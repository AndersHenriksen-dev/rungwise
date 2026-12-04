# Expo Router

## What problem it solves

An app needs navigation: which screen shows for which state, how back works, and on the web demo, real URLs a recruiter
can open and share. Expo Router does this from the file system, so adding a screen is adding a file.

## Mental model

Every file under `app/src/app/` is a route. `index.tsx` is `/`, `lesson/[id].tsx` would be `/lesson/123`. A
`_layout.tsx` wraps the routes next to it in a navigator (a stack, tabs). On Android the routes become native screens;
on the web the same files become pages with URLs, and `expo export --platform web` renders them to static HTML.

## How this repo uses it

- [app/package.json](../../app/package.json) sets `"main": "expo-router/entry"`.
- [app/app.json](../../app/app.json) adds the `expo-router` plugin, the `rungwise` URL scheme, typed routes and static
  web output.
- [app/src/app/_layout.tsx](../../app/src/app/_layout.tsx) is a header-less stack. The routes are the path
  (`index.tsx`), `lesson/[nodeId].tsx`, `practice/[nodeId].tsx`, `checkpoint/[id].tsx` and `stats.tsx`.
- Route parameters are read with `routeParam` in
  [route-param.ts](../../app/src/components/route-param.ts), because a URL is input anyone can type.
- Components live in `app/src/components/`, outside the routes folder, imported as `@/components/...`.

## Commands I will use most

```bash
pnpm --filter @rungwise/app start       # dev server; press a for Android, w for web
pnpm --filter @rungwise/app export:web  # static web build into app/dist
```

```tsx
import { Link, router, useLocalSearchParams } from "expo-router";
<Link href="/lesson/compound-growth">Start</Link>
router.push({ pathname: "/lesson/[id]", params: { id } });
```

## Common mistakes

- Putting a component file inside `src/app/`, which turns it into a route.
- Writing navigation code from memory: Expo Router changes between SDKs. Check the docs for the SDK in
  `app/package.json`.
- Forgetting that every route needs a default export, the one place where the named-exports rule does not apply.

## Read more

- [Expo Router introduction](https://docs.expo.dev/router/introduction/)
- [Static rendering for web](https://docs.expo.dev/router/web/static-rendering/)
