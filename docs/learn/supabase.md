# Supabase

## What problem it solves

Sync needs a server that holds my answer log and lets only me read and write it. Writing that server myself means an
API, auth, a database, hosting and backups. Supabase is hosted Postgres with auth, a REST API generated from the
tables, and file storage, on a free tier that covers one user many times over.

## Mental model

- **Postgres is the API.** PostgREST turns each table into REST endpoints; `supabase-js` builds those requests.
- **Row-level security (RLS) is the access control.** The publishable key in the app is public by design. What stops
  anyone else reading my answers is a policy on each table, checked by Postgres on every query, using the signed-in
  user's id from the JWT (`auth.uid()`).
- **Sign-ups are off**, so the only account is the one I create in the dashboard.
- **Storage** holds the content packs in a public bucket, so the web demo can load them without logging in.

## How this repo uses it

- [supabase/migrations/20261204190000_init.sql](../../supabase/migrations/20261204190000_init.sql): `nodes`, `edges`,
  `answer_events`, their policies and the `content-packs` bucket. `answer_events` has select and insert policies only,
  so the log is append only through the API.
- [supabase/config.toml](../../supabase/config.toml): sign-ups off for the local CLI stack.
- [app/src/data/supabase.ts](../../app/src/data/supabase.ts): the client, with the session kept in expo-sqlite's
  `localStorage`; [config.ts](../../app/src/data/config.ts) reads `EXPO_PUBLIC_SUPABASE_URL` and
  `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY` from the environment. Without them, sync stays off.

## Commands I will use most

```bash
supabase link --project-ref <ref>     # once
supabase db push                      # apply new migrations to the hosted project
supabase migration new <name>         # start the next migration
```

## Common mistakes

- A table without RLS turned on: anyone with the public key can read it. Every table here enables it in the same
  migration that creates it.
- Putting the secret (service role) key in the app. It bypasses RLS. Only the publishable key goes in `EXPO_PUBLIC_*`.
- Expecting `config.toml` to change the hosted project's auth settings. Sign-ups have to be turned off in the
  dashboard too.

## Read more

- [Row level security](https://supabase.com/docs/guides/database/postgres/row-level-security)
- [supabase-js with React Native](https://supabase.com/docs/guides/auth/quickstarts/react-native)
- [Supabase CLI: local development and migrations](https://supabase.com/docs/guides/local-development)
