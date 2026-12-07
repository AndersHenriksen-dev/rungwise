import type { SupabaseClient } from "@supabase/supabase-js";
import { useMigrations } from "drizzle-orm/expo-sqlite/migrator";
import { createContext, type ReactNode, useContext, useEffect, useState } from "react";
import { AppState, Text } from "react-native";
import migrations from "../../drizzle/migrations";
import { hasUnsyncedAnswers, insertEvents, listAnswers } from "./answers";
import { type ExpoAppDatabase, openAppDatabase } from "./client";
import { isDemoMode, isQaBuild, supabaseSettings } from "./config";
import { supabaseContentSource } from "./content-remote";
import { type ContentSource, updateContent } from "./content-update";
import { buildDemoAnswers } from "./demo";
import { questions } from "./schema";
import { adoptStoredSession } from "./session";
import { createSupabaseClient, isSignedIn } from "./supabase";
import { supabaseRemote } from "./supabase-remote";
import { createSyncScheduler, retryWhilePending, type SyncScheduler } from "./sync-scheduler";

/** What every data hook reads: the open database, whether this is the demo, and sync when it is on. */
export type DataContextValue = {
  readonly db: ExpoAppDatabase;
  readonly demo: boolean;
  readonly supabase: SupabaseClient | undefined;
  readonly sync: SyncScheduler | undefined;
  /** Supabase Storage when Supabase is configured; used when `DataProvider` is given no content source. */
  readonly defaultContentSource: ContentSource | undefined;
};

const DataContext = createContext<DataContextValue | undefined>(undefined);

/** The data context. Throws outside `DataProvider`, which is a wiring bug, not a state to handle. */
export function useDataContext(): DataContextValue {
  const value = useContext(DataContext);
  if (!value) throw new Error("useDataContext must be used inside DataProvider");
  return value;
}

function seedDemo(db: ExpoAppDatabase): void {
  if (listAnswers(db).length > 0) return;
  // Only the columns the demo needs: the bodies of every question pass 1 MB, the most a synchronous read returns on web.
  const installed = db
    .select({ id: questions.id, nodeId: questions.nodeId, depth: questions.depth, format: questions.format })
    .from(questions)
    .all();
  // Marked synced so the push never picks them up, though demo mode has no remote anyway.
  insertEvents(db, buildDemoAnswers(installed, new Date()), "demo");
}

function useStartup(value: DataContextValue, ready: boolean, contentSource: ContentSource | undefined): void {
  useEffect(() => {
    if (!ready) return;
    const { db, demo, supabase, sync } = value;
    const requestSync = async () => {
      try {
        if (sync && supabase && (await isSignedIn(supabase))) await sync.request();
      } catch (error: unknown) {
        console.warn("Sync check failed", error);
      }
    };
    const loadContent = async () => {
      if (contentSource) {
        await updateContent(db, contentSource).catch((error: unknown) => console.warn("Content update failed", error));
      }
      // The QA walk climbs every path from the first rung, so its build starts with no answers.
      if (demo && !isQaBuild()) seedDemo(db);
    };
    // Independent, so a slow pack download on a weak signal does not hold back pushing the answers I gave offline.
    void loadContent().catch((error: unknown) => console.warn("Demo seeding failed", error));
    // Adopting a session from before accounts comes before the first sync, so that sync runs as the adopted account.
    void adoptStoredSession(db, supabase)
      .catch((error: unknown) => console.warn("Session check failed", error))
      .then(requestSync);
    const startRetry = () => (sync ? retryWhilePending(() => hasUnsyncedAnswers(db), requestSync) : () => {});
    let stopRetry = startRetry();
    const subscription = AppState.addEventListener("change", (state) => {
      stopRetry();
      stopRetry = () => {};
      if (state !== "active") return;
      stopRetry = startRetry();
      void requestSync();
    });
    return () => {
      subscription.remove();
      stopRetry();
    };
  }, [ready, value, contentSource]);
}

function createContextValue(db: ExpoAppDatabase): DataContextValue {
  const demo = isDemoMode();
  const settings = demo ? undefined : supabaseSettings();
  const supabase = settings ? createSupabaseClient(settings) : undefined;
  const sync = supabase
    ? createSyncScheduler(db, supabaseRemote(supabase), (error) => console.warn("Sync failed", error))
    : undefined;
  const defaultContentSource = settings ? supabaseContentSource(settings) : undefined;
  return { db, demo, supabase, sync, defaultContentSource };
}

type ProviderProps = { readonly children: ReactNode; readonly contentSource?: ContentSource };

function MigratedProvider({ value, children, contentSource }: ProviderProps & { readonly value: DataContextValue }) {
  const { success, error } = useMigrations(value.db, migrations);
  useStartup(value, success, contentSource ?? value.defaultContentSource);
  if (error) return <Text accessibilityRole="alert">Could not open the local database: {error.message}</Text>;
  if (!success) return null;
  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

/**
 * Open the database, apply migrations, then start the background work: content updates, demo seeding on the web, and
 * sync when Supabase is configured and I am signed in. Sync runs on start, after every answer, when the app comes to the
 * front, and every minute while answers wait to be pushed. Children render only once the database is ready.
 *
 * @param contentSource Where content packs come from. Without one, the app reads Supabase Storage when Supabase is
 *   configured, and otherwise uses the installed content as it is (the web demo passes a bundled pack).
 */
export function DataProvider({ children, contentSource }: ProviderProps) {
  const [value, setValue] = useState<DataContextValue>();
  const [openError, setOpenError] = useState<Error>();
  useEffect(() => {
    let live = true;
    openAppDatabase()
      .then((db) => live && setValue(createContextValue(db)))
      .catch((error: unknown) => live && setOpenError(error instanceof Error ? error : new Error(String(error))));
    return () => {
      live = false;
    };
  }, []);

  if (openError) return <Text accessibilityRole="alert">Could not open the local database: {openError.message}</Text>;
  if (!value) return null;
  return (
    <MigratedProvider value={value} contentSource={contentSource}>
      {children}
    </MigratedProvider>
  );
}
