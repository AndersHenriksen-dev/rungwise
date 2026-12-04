import { createContext, type ReactNode, useContext, useEffect, useState } from "react";
import type { LearningRepository } from "./repository";

const RepositoryContext = createContext<LearningRepository | null>(null);

/** Makes one repository available to every screen below it. */
export function RepositoryProvider({ repository, children }: { repository: LearningRepository; children: ReactNode }) {
  return <RepositoryContext.Provider value={repository}>{children}</RepositoryContext.Provider>;
}

/** The repository from the nearest provider. Throws when there is none, which is a wiring bug. */
export function useRepository(): LearningRepository {
  const repository = useContext(RepositoryContext);
  if (repository === null) {
    throw new Error("useRepository needs a RepositoryProvider above it");
  }
  return repository;
}

/**
 * Loads one value from the repository and re-loads when `key` changes. `undefined` while loading. Becomes a Drizzle
 * live query when the SQLite layer lands.
 */
export function useRepositoryValue<T>(
  load: (repository: LearningRepository) => Promise<T>,
  key: string,
): T | undefined {
  const repository = useRepository();
  const [value, setValue] = useState<T | undefined>(undefined);
  // biome-ignore lint/correctness/useExhaustiveDependencies: `key` names what `load` reads; `load` is a fresh closure each render.
  useEffect(() => {
    let active = true;
    setValue(undefined);
    load(repository).then((loaded) => {
      if (active) setValue(loaded);
    });
    return () => {
      active = false;
    };
  }, [repository, key]);
  return value;
}
