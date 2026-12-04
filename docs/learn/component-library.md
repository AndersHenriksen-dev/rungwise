# A small component library

## What problem it solves

Without shared components, every screen re-decides button height, colours for right and wrong, and what a tappable
row looks like, and the screens drift apart. A component library from npm solves that but brings its own look
and many components I would not use. The question formats here are custom anyway, so the app has its own small set.

## Mental model

Three layers, each only allowed to use the one below:

```text
routes (app/src/app/)        what a screen shows and where it navigates
question formats, ladder     one component per question format, the path's rungs
primitives (components/)     Button, AnswerOption, NumberPad, ProgressBar, Pill, Screen
tokens (theme/tokens.json)   colours, radii, type sizes
```

A primitive takes plain props and knows nothing about lessons or questions. A format component owns its own input
state and reports the answer upward through `onDraft`; it never grades. Grading and the Check, feedback and Continue
flow live once, in `QuestionCard`, so all five formats behave the same.

## How this repo uses it

- [app/src/components/](../../app/src/components/) holds the primitives.
- [app/src/questions/](../../app/src/questions/) holds one file per format, `question-card.tsx` that wraps them, and
  `question-session.tsx` that runs a list of them.
- [app/src/path/](../../app/src/path/) holds the ladder and its rungs.
- Option states (idle, selected, right, wrong) are one function, `optionState` in
  [answer-option.tsx](../../app/src/components/answer-option.tsx), shared by every choice format.

## Commands and APIs I will use most

```tsx
<Button label="Check" disabled={draft === null} onPress={check} />
<AnswerOption label={text} state={optionState(i, picked, correct, checked)} onPress={() => pick(i)} />
<QuestionCard key={question.id} question={question} topic="Compound interest" onAnswered={record} />
```

## Common mistakes

- Reusing a format component across questions without `key={question.id}`: React keeps the old picked answer.
- Putting a learning rule in a component ("is this mastered?"). It belongs in `engine/`.
- Adding a variant prop for a one-off. If only one screen needs it, style that screen.

## Read more

- [Thinking in React](https://react.dev/learn/thinking-in-react)
- [React Native core components](https://reactnative.dev/docs/components-and-apis)
