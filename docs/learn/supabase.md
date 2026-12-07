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
- **Anyone can sign up**, with email and password or Google. Every account sees only its own answers, because of RLS.
  `delete_my_account()` is a `security definer` function, so a user can delete their own `auth.users` row, which the
  API alone does not allow.
- **Storage** holds the content packs in a public bucket, so the web demo can load them without logging in.

## How this repo uses it

- [supabase/migrations/20261204190000_init.sql](../../supabase/migrations/20261204190000_init.sql): `nodes`, `edges`,
  `answer_events`, their policies and the `content-packs` bucket. `answer_events` has select and insert policies only,
  so the log is append only through the API.
- [supabase/config.toml](../../supabase/config.toml): sign-ups, email codes and Google for the local CLI stack.
- [supabase/migrations/20261207190000_accounts.sql](../../supabase/migrations/20261207190000_accounts.sql):
  `delete_my_account()`, called from Settings.
- [app/src/data/supabase.ts](../../app/src/data/supabase.ts): the client, with the session kept in expo-sqlite's
  `localStorage`; [config.ts](../../app/src/data/config.ts) reads `EXPO_PUBLIC_SUPABASE_URL` and
  `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY` from the environment. Without them, sync stays off. It also holds the email and
  password steps: sign-in, sign-up, the 6-digit code (`verifyOtp`) and the password reset.
- [app/src/data/google.ts](../../app/src/data/google.ts): Google sign-in. `signInWithOAuth` with
  `skipBrowserRedirect` gives a URL, `expo-web-browser`'s `openAuthSessionAsync` opens it in a browser tab and returns
  when Google redirects to `rungwise://auth-callback`, and `exchangeCodeForSession` trades the code for a session (the
  PKCE flow, set on the client).
- [app/src/data/session.ts](../../app/src/data/session.ts): which account owns the phone's progress, and sign-out.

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
- Expecting `config.toml` to change the hosted project's auth settings. Sign-ups, Google and the SMTP sender are set in
  the dashboard too ([docs/play-store/setup.md](../play-store/setup.md)).
- Gating the app on `getSession()`. Offline with an expired access token it can come back empty, which would sign a
  commuter out in a tunnel. The app gates on its own remembered account instead.
- Leaving the built-in email sender on. It only mails the project's team, so nobody else gets their code.

## Read more

- [Row level security](https://supabase.com/docs/guides/database/postgres/row-level-security)
- [supabase-js with React Native](https://supabase.com/docs/guides/auth/quickstarts/react-native)
- [Native mobile deep linking and OAuth](https://supabase.com/docs/guides/auth/native-mobile-deep-linking)
- [Supabase CLI: local development and migrations](https://supabase.com/docs/guides/local-development)
