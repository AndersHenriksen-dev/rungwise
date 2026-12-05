# EAS Hosting

## What problem it solves

The web demo needs a public URL that serves the exported Expo Router site. EAS Hosting is Expo's own host for that
output: one command uploads the build, and the free plan covers 100,000 requests a month.

## Mental model

`expo export --platform web` writes a static site to `app/dist/`: one HTML file per route plus the JavaScript bundles.
`eas deploy` uploads that folder as an immutable deployment with its own URL. `--prod` also points the production alias
at it, so `https://rungwise.expo.app` always shows the newest production deployment. The subdomain is picked once, on
the first deploy, and stays.

EAS Hosting reads the `headers` option of the `expo-router` plugin in `app/app.json` and sends those headers with every
page. The demo needs two of them (`Cross-Origin-Opener-Policy: same-origin` and `Cross-Origin-Embedder-Policy:
credentialless`), because expo-sqlite on the web only opens its database in a cross-origin isolated page.

## How this repo uses it

- `uv run content-web` writes every area's pack and a manifest into `app/public/content/`. The export copies
  `public/` into the site, so the demo serves its own content at `/content/manifest.json`.
- The `web-deploy` job in `.github/workflows/ci.yml` runs that, exports the web build and runs
  `eas deploy --prod --non-interactive --dev-domain rungwise`, with `eas-cli` pinned to one version because it runs
  with the token in its environment.
- It runs on a push to `main` that changes `app/`, `content/` or the content code, or when CI is started by hand
  on `main` from the Actions tab.
- It is off until the repository variable `EXPO_WEB_DEPLOY` is `true`. It logs in to Expo with the `EXPO_TOKEN`
  secret, a personal access token from <https://expo.dev/settings/access-tokens>.

## Commands I will use most

```bash
cd app
uv run content-web                        # from the repo root: the packs, into app/public/content/
pnpm export:web                           # build the site into dist/
pnpm dlx eas-cli@latest deploy            # a preview deployment with its own URL, production untouched
pnpm dlx eas-cli@latest deploy --prod     # replace what https://rungwise.expo.app serves
gh workflow run ci.yml --ref main         # the same deploy from CI, without an app change
```

## Common mistakes

- Deploying without exporting first: `eas deploy` uploads whatever is in `dist/`, including an old build.
- Testing the demo on a host that does not send the two cross-origin headers: the page loads, but the database never
  opens.
- Letting the `EXPO_TOKEN` leak: it can deploy and push updates as me. Revoke it on the access tokens page if it does.

## Where to read more

- <https://docs.expo.dev/eas/hosting/get-started/>
- <https://docs.expo.dev/router/web/server-headers/>
