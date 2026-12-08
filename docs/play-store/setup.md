# Setup before the first store build

Four dashboards, about an hour in total. `<ref>` is the Supabase project id, the first part of
`EXPO_PUBLIC_SUPABASE_URL`.

## 1. Supabase

1. Apply the new migration: `supabase db push` (adds `delete_my_account()`).
2. **Authentication > Sign In / Providers > Email:** sign-ups on, Confirm email on, minimum password length 8.
3. **Authentication > Sign In / Providers > Google:** on, with the client ID and secret from step 2 below.
4. **Authentication > URL Configuration:** Site URL `https://rungwise.expo.app`, and add `rungwise://auth-callback` to
   Redirect URLs.
5. **Authentication > Emails > SMTP Settings:** the built-in sender only mails the project's own team, so set a real
   one. The simplest is Gmail: host `smtp.gmail.com`, port `465`, user `anhenr.dev@gmail.com`, password a Google
   [app password](https://myaccount.google.com/apppasswords) (needs 2-step verification), sender name `Rungwise`.
   Gmail allows about 500 emails a day, far more than a closed test needs.
6. **Authentication > Emails > Templates:** the app asks for the code, not a link (6 or 8 digits both work; set Email OTP Length to 6 under Providers > Email for shorter codes). In "Confirm signup" and
   "Reset password", replace the link with the code:

   ```html
   <h2>Your Rungwise code</h2>
   <p>Enter this code in the app: <strong>{{ .Token }}</strong></p>
   <p>It expires in one hour. If you did not ask for it, ignore this email.</p>
   ```

7. The free plan pauses a project after 7 days with no requests. Testers and I keep it busy; if it ever pauses, restore
   it from the dashboard.

## 1b. Supabase hardening before going public

Sign-ups are open, so anyone can make accounts and trigger emails. These keep that cheap and contained.

1. Apply `20261207210000_answer_limits.sql` with `supabase db push`: size caps on every free-form answer column and at most
   5,000 answers per account per 24 hours, so one account cannot fill the 500 MB free database.
2. **Authentication > Rate Limits:** emails sent 30 an hour (Gmail's daily cap stays far away), sign-ups and sign-ins
   30 per 5 minutes per IP (the default).
3. **Authentication > URL Configuration:** Redirect URLs holds `rungwise://auth-callback` and nothing else: no
   `localhost`, no wildcard.
4. Send the codes from a Gmail account made only for Rungwise, not the address on the Play listing. A flood of
   sign-up mails can get the sending account suspended, and an app password opens the whole mailbox.
5. **Organization > Legal Documents:** sign the Data Processing Addendum, which the privacy policy relies on.
6. The free plan has no billing, so abuse can at worst make the project read-only, never cost money. Keep it on the
   free plan, or keep the spend cap on if it ever moves to Pro.

## 2. Google Cloud (for "Continue with Google")

1. [console.cloud.google.com](https://console.cloud.google.com): create a project `Rungwise`.
2. **Google Auth Platform > Branding:** app name Rungwise, support email, the logo, home page
   `https://rungwise.expo.app`, privacy policy `https://rungwise.expo.app/privacy`, authorised domain `supabase.co`.
3. **Audience:** External, then Publish app. Left in the "Testing" status, only listed test users could sign in.
4. **Data access:** the default `openid`, `email` and `profile` scopes only. They are not sensitive, so no review.
5. **Clients > Create client:** type Web application, authorised redirect URI
   `https://<ref>.supabase.co/auth/v1/callback`. Copy the client ID and secret into Supabase (step 1.3).

No Android client and no SHA-1 fingerprint are needed: the sign-in runs in a browser tab through Supabase.

## 3. EAS environment

The `production` profile reads the `production` EAS environment. Copy the two variables from `preview`:

```bash
cd app
eas env:create --environment production --name EXPO_PUBLIC_SUPABASE_URL --value <url> --visibility plaintext
eas env:create --environment production --name EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY --value <key> --visibility plaintext
```

## 4. The store build

```bash
pnpm --filter @rungwise/app build:store
```

This makes a signed Android App Bundle (`.aab`). EAS makes and keeps the upload key on the first run; answer yes. The
version code goes up by one on every build (`autoIncrement`, stored on EAS). The app targets Android 16 (API 36), which
is what Play requires for new apps. Upload the `.aab` by hand to the closed testing track the first time; Play then
turns on Play App Signing. Later builds can go up with `eas submit --profile production` once a Play service account
key is set up.

Accounts add a native module (`expo-web-browser`), so the phone also needs a new preview build
(`pnpm build:phone`), not only an over the air update.

## 5. The reviewer account

Sign-in is required, so Play's reviewers need a login. Create an email and password account in the app (for example a
`+review` Gmail alias), confirm it, and enter it under **App content > App access** with the note "Sign in with these
credentials on the first screen".
