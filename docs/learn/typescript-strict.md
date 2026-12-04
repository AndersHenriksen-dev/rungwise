# TypeScript strict mode

## What problem it solves

Plain TypeScript lets a lot through: a value that might be `undefined` used as if it were there, an implicit `any`
that switches type checking off for everything it touches. Those are exactly the bugs a type checker should catch.
Strict mode turns those checks on.

## Mental model

`strict: true` is a bundle of flags, the important ones being `strictNullChecks` (`null` and `undefined` are their own
types, not members of every type) and `noImplicitAny` (a value with no inferable type is an error, not `any`).
`noUncheckedIndexedAccess` goes one step further: reading `array[i]` or `record[key]` gives `T | undefined`, because
the index might be out of range. `tsc --noEmit` checks types and writes no files; Metro (in the app) and SWC (in the
tests) strip the types and never check them, which is why `tsc` has its own step.

## How this repo uses it

- [tsconfig.base.json](../../tsconfig.base.json) sets strict, `noUncheckedIndexedAccess`,
  `exactOptionalPropertyTypes` and `verbatimModuleSyntax`. `engine/` and `schema/` extend it.
- [app/tsconfig.json](../../app/tsconfig.json) extends Expo's base config and adds the same strict flags, because
  Expo's base sets the module options Metro needs.
- `pnpm typecheck` runs `tsc --noEmit` in every package; the Stop hook and CI run it too.

## Commands I will use most

```bash
pnpm typecheck                          # every package
pnpm --filter @rungwise/engine typecheck
```

## Common mistakes

- Reaching for `as SomeType` or `!` to silence an error. Both tell the compiler to trust me; narrow the value instead
  (`if (x === undefined) return`).
- Typing data from outside the process with a plain type. JSON from a file or the network is `unknown` until a Zod
  schema has parsed it.
- `const first = items[0]` then using `first.name`: with `noUncheckedIndexedAccess` that is an error, correctly, since
  the array may be empty.

## Read more

- [TSConfig reference: strict](https://www.typescriptlang.org/tsconfig/#strict)
- [noUncheckedIndexedAccess](https://www.typescriptlang.org/tsconfig/#noUncheckedIndexedAccess)
- [Narrowing](https://www.typescriptlang.org/docs/handbook/2/narrowing.html)
