# Drizzle with expo-sqlite

## What problem it solves

The phone keeps all its data in SQLite so the app works in flight mode. Without an ORM I would write SQL strings by
hand, map every row to a type by hand, and write migration scripts by hand, and nothing would tell me when a query and
the table disagree. Drizzle gives typed queries built from the table definitions, generates the migration SQL from
changes to those definitions, and has a `useLiveQuery` hook that re-renders a screen when the rows it reads change.

## Mental model

- **expo-sqlite** is the database: a real SQLite file on the phone, and SQLite compiled to WebAssembly in a web worker
  on the web build.
- **Drizzle** is a thin, typed query builder over it. A table is a TypeScript value (`sqliteTable(...)`); a query built
  from it knows its result type. Drizzle adds no runtime model layer: a select returns plain objects.
- **drizzle-kit** compares the table definitions with the last snapshot in `drizzle/meta/` and writes the difference
  as a numbered `.sql` file. The app applies any it has not applied yet on start (`useMigrations`).
- **Live queries**: the database is opened with `enableChangeListener`, so SQLite reports every write; `useLiveQuery`
  re-runs its query when a table it reads changes.

```text
src/data/schema.ts --drizzle-kit generate--> drizzle/0001_*.sql + migrations.js --useMigrations--> phone's SQLite
```

## How this repo uses it

- [app/src/data/schema.ts](../../app/src/data/schema.ts): every local table.
- [app/drizzle/](../../app/drizzle/): generated migrations, never edited by hand.
- [app/src/data/client.ts](../../app/src/data/client.ts) opens the database; [provider.tsx](../../app/src/data/provider.tsx)
  applies migrations before any screen renders.
- [app/src/data/hooks.ts](../../app/src/data/hooks.ts): the live-query hooks screens call.
- Every data function takes an `AppDatabase` ([database.ts](../../app/src/data/database.ts)), the type both the
  expo-sqlite and the better-sqlite3 drivers produce, so the tests run the same queries against real in-memory SQLite
  ([test-database.ts](../../app/src/data/test-database.ts)).
- [babel.config.js](../../app/babel.config.js) and [metro.config.js](../../app/metro.config.js) let the bundle import
  `.sql` files, and serve the WebAssembly build with the two headers it needs on the web.

## Commands I will use most

```bash
pnpm --filter @rungwise/app db:generate      # after changing schema.ts: write the next migration
```

```ts
db.select().from(questions).where(eq(questions.nodeId, id)).all();      // sync read
db.insert(answerEvents).values(row).onConflictDoNothing().run();         // idempotent write
db.transaction((tx) => { ... });                                         // all or nothing
const { data } = useLiveQuery(db.select().from(nodes));                  // re-renders on change
```

## Common mistakes

- Changing `schema.ts` without running `db:generate`. The tests apply the real migrations, so they fail at once.
- Editing or deleting a migration that has shipped. Phones that already ran it will never run the new text; add a new
  migration instead.
- Opening the database with `openDatabaseSync` on the web: the worker is not loaded yet and the call throws. The app
  opens it once with `openDatabaseAsync`, then everything else is sync.
- Forgetting `enableChangeListener`: live queries then never update.

## Read more

- [Drizzle: get started with Expo SQLite](https://orm.drizzle.team/docs/get-started/expo-new)
- [expo-sqlite reference, SDK 58](https://docs.expo.dev/versions/v58.0.0/sdk/sqlite/)
- [Expo blog: modern SQLite for React Native apps](https://expo.dev/blog/modern-sqlite-for-react-native-apps)
