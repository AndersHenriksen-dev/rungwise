# Jest and React Native Testing Library

## What problem it solves

The domain rules (mastery, unlocking, FSRS) are where a silent bug would make the app teach me badly, and the screens
are where a bug would make it unusable on the commute. Jest runs tests for both; React Native Testing Library (RNTL)
lets component tests act like a user instead of poking at internals.

## Mental model

Jest finds `*.test.ts(x)` files, compiles them with a transformer, runs each file in its own sandbox, and reports
`expect` failures. The transformer differs by package:

- `engine/` and `schema/` use `@swc/jest`: a fast compiler that strips types. No React Native involved.
- `app/` uses the `jest-expo` preset: the same Babel preset Metro uses, plus mocks for native modules, so tests see the
  code the app ships.

RNTL renders a component into a tree in memory (no phone, no emulator) and gives queries that mirror how a person finds
things: by role, by label, by text. If a test cannot find a button by its label, a screen reader user cannot either.

## How this repo uses it

- Tests sit next to the code: [engine/src/mastery.test.ts](../../engine/src/mastery.test.ts),
  [app/src/components/path-placeholder.test.tsx](../../app/src/components/path-placeholder.test.tsx).
- Each package has its own `jest.config.cjs`. `pnpm test` at the root runs them all; the Stop hook and CI too.

## Commands I will use most

```bash
pnpm test                                        # every package
pnpm --filter @rungwise/engine test -- --watch   # rerun on save while working on one package
pnpm --filter @rungwise/app test -- -t "disclaimer"   # only tests whose name matches
```

```tsx
await render(<PathPlaceholder />);
screen.getByRole("header", { name: "Rungwise" });
expect(screen.getByText(DISCLAIMER)).toBeOnTheScreen();
```

## Common mistakes

- Querying by `testID` when a role or text query would work. Reach for `testID` only when nothing visible identifies
  the element.
- Testing a domain rule through a component. Test it directly in `engine/`, and keep component tests about what the
  user sees.
- Mocking the module under test. Mock only what leaves the process: the network, SQLite, the clock.

## Read more

- [Jest: getting started](https://jestjs.io/docs/getting-started)
- [Expo: unit testing with Jest](https://docs.expo.dev/develop/unit-testing/)
- [RNTL: queries](https://callstack.github.io/react-native-testing-library/docs/api/queries)
