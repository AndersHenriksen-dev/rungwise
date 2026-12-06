import { fireEvent, render, screen } from "@testing-library/react-native";
import { FIXTURE_QUESTIONS } from "@/screen-data/test-support";
import type { Question, QuestionFormat } from "@/screen-data/types";
import { QuestionCard } from "./question-card";

jest.mock("expo-haptics", () => ({
  notificationAsync: jest.fn(() => Promise.resolve()),
  NotificationFeedbackType: { Success: "success", Error: "error" },
}));

function sample(format: QuestionFormat): Question {
  const question = FIXTURE_QUESTIONS.find((candidate) => candidate.format === format);
  if (question === undefined) throw new Error(`no sample question in format ${format}`);
  return question;
}

async function renderCard(question: Question) {
  const onAnswered = jest.fn();
  await render(<QuestionCard question={question} topic="Compound interest" onAnswered={onAnswered} />);
  return onAnswered;
}

const press = (name: string | RegExp) => fireEvent.press(screen.getByRole("button", { name }));

describe("QuestionCard", () => {
  it("keeps Check disabled until an answer is picked", async () => {
    await renderCard(sample("multipleChoice"));
    expect(screen.getByRole("button", { name: "Check" })).toBeDisabled();
  });

  it("marks a right multiple choice answer and hands it up on Continue", async () => {
    const onAnswered = await renderCard(sample("multipleChoice"));
    await press("Interest is paid on last year's interest too");
    await press("Check");
    expect(screen.getByText("Right.", { exact: false })).toBeOnTheScreen();
    await press("Continue");
    expect(onAnswered).toHaveBeenCalledWith({ format: "multipleChoice", index: 1 }, true);
  });

  it("explains a wrong multiple choice answer", async () => {
    const onAnswered = await renderCard(sample("multipleChoice"));
    await press("The rate goes up in year 2");
    await press("Check");
    expect(screen.getByText("Not quite.", { exact: false })).toBeOnTheScreen();
    await press("Continue");
    expect(onAnswered).toHaveBeenCalledWith({ format: "multipleChoice", index: 0 }, false);
  });

  it("grades a number typed on the pad", async () => {
    const onAnswered = await renderCard(sample("numeric"));
    for (const digit of ["1", "1", "0", "2", "5"]) await press(digit);
    expect(screen.getByLabelText("Your answer: 11,025 kr")).toBeOnTheScreen();
    await press("Check");
    await press("Continue");
    expect(onAnswered).toHaveBeenCalledWith({ format: "numeric", value: 11025 }, true);
  });

  it("takes a negative number with the sign key", async () => {
    const base = sample("numeric");
    if (base.format !== "numeric") throw new Error("sample is not a numeric question");
    const question: Question = { ...base, expected: -1500, tolerance: { absolute: 1 } };
    const onAnswered = await renderCard(question);
    await press("Change sign");
    for (const digit of ["1", "5", "0", "0"]) await press(digit);
    expect(screen.getByLabelText("Your answer: -1,500 kr")).toBeOnTheScreen();
    await press("Check");
    await press("Continue");
    expect(onAnswered).toHaveBeenCalledWith({ format: "numeric", value: -1500 }, true);
  });

  it("grades steps tapped in order", async () => {
    const question = sample("ordering");
    if (question.format !== "ordering") throw new Error("sample is not an ordering question");
    const onAnswered = await renderCard(question);
    for (const step of question.steps) await press(step);
    await press("Check");
    await press("Continue");
    expect(onAnswered).toHaveBeenCalledWith({ format: "ordering", order: question.steps }, true);
  });

  it("shows the right order after a wrong one", async () => {
    const question = sample("ordering");
    if (question.format !== "ordering") throw new Error("sample is not an ordering question");
    await renderCard(question);
    for (const step of [...question.steps].reverse()) await press(step);
    await press("Check");
    expect(screen.getByText(`Right order: ${question.steps.join(", ")}`)).toBeTruthy();
  });

  it("shows no right order after a right one", async () => {
    const question = sample("ordering");
    if (question.format !== "ordering") throw new Error("sample is not an ordering question");
    await renderCard(question);
    for (const step of question.steps) await press(step);
    await press("Check");
    expect(screen.queryByText(/^Right order:/)).toBeNull();
  });

  it("takes a placed step back when it is tapped again", async () => {
    const question = sample("ordering");
    if (question.format !== "ordering") throw new Error("sample is not an ordering question");
    await renderCard(question);
    const first = question.steps[0] ?? "";
    await press(first);
    await press(`1. ${first}`);
    expect(screen.queryByRole("button", { name: `1. ${first}` })).toBeNull();
  });

  it("grades the tapped wrong line", async () => {
    const onAnswered = await renderCard(sample("spotTheError"));
    await press("After year 2: 1,100 + 100 = 1,200");
    await press("Check");
    await press("Continue");
    expect(onAnswered).toHaveBeenCalledWith({ format: "spotTheError", index: 2 }, true);
  });

  it("asks why only after a scenario option is picked, and needs both right", async () => {
    const onAnswered = await renderCard(sample("scenario"));
    expect(screen.queryByText("Why?")).toBeNull();
    await press("Loan B: 6.1%, added yearly");
    await press("A lower headline rate always costs less");
    await press("Check");
    await press("Continue");
    expect(onAnswered).toHaveBeenCalledWith({ format: "scenario", option: 1, reason: 1 }, false);
  });
});
