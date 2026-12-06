import { type Answer, areaPath, buildGraph, isCheckpointPassed, placeCheckpoints, planPath } from "@rungwise/engine";
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { useState } from "react";
import { Pressable, Text } from "react-native";
import CheckpointScreen from "@/app/checkpoint/[id]";
import type { AnswerInput } from "@/data/answers";
import type { SessionResult } from "@/questions/question-session";
import { dataState, recordAnswerMock } from "@/screen-data/data-mock";
import { SAMPLE_PACK } from "@/screen-data/sample-pack";
import type { Question, Answer as Response } from "@/screen-data/types";

const AREA = SAMPLE_PACK.area;
const GRAPH = buildGraph(
  SAMPLE_PACK.nodes.map((node) => ({ id: node.id, title: node.title, area: node.area })),
  SAMPLE_PACK.edges,
);
const [FIRST] = placeCheckpoints(areaPath(GRAPH, AREA));
if (FIRST === undefined) throw new Error("the sample pack has no checkpoint");

/** Every node of the first section mastered at apply: 4 right answers each, a minute apart. */
const SECTION_MASTERED: Answer[] = FIRST.sectionNodeIds.flatMap((nodeId, node) =>
  Array.from({ length: 4 }, (_, turn) => ({
    nodeId,
    depth: "apply" as const,
    correct: true,
    answeredAt: new Date(Date.UTC(2026, 0, 1, 12, node * 4 + turn)),
    context: "lesson" as const,
  })),
);

const mockDismissTo = jest.fn();
const mockParams = { id: FIRST.id, area: AREA };
jest.mock("expo-router", () => ({
  useRouter: () => ({ back: jest.fn(), dismissTo: mockDismissTo }),
  useLocalSearchParams: () => mockParams,
}));
jest.mock("@/data", () => jest.requireActual("@/screen-data/data-mock").dataMock);

// The question run has its own tests; here it is a pair of buttons, so the test decides each answer.
jest.mock("@/questions/question-session", () => ({ QuestionSession: MockQuestionSession }));

function MockQuestionSession({
  questions,
  onAnswer,
  onFinish,
}: {
  questions: readonly Question[];
  onAnswer: (question: Question, answer: Response, correct: boolean) => void;
  onFinish: (result: SessionResult) => void;
}) {
  const [index, setIndex] = useState(0);
  const [right, setRight] = useState(0);
  const answer = (correct: boolean) => {
    const question = questions[index] as Question;
    onAnswer(question, { format: "multipleChoice", index: 0 }, correct);
    const tally = right + (correct ? 1 : 0);
    setRight(tally);
    if (index + 1 >= questions.length) onFinish({ correct: tally, total: questions.length });
    else setIndex(index + 1);
  };
  return (
    <>
      <Text>{`${index + 1} / ${questions.length}`}</Text>
      <Pressable accessibilityRole="button" accessibilityLabel="Answer right" onPress={() => answer(true)} />
      <Pressable accessibilityRole="button" accessibilityLabel="Answer wrong" onPress={() => answer(false)} />
    </>
  );
}

/** Recorded answers land in the engine's log, as they do through SQLite. */
function recordIntoLog(input: AnswerInput): void {
  const { answeredAt, questionId: _q, format: _f, response: _r, ...rest } = input;
  dataState.engineAnswers = [...dataState.engineAnswers, { ...rest, answeredAt: answeredAt ?? new Date() }];
}

async function answer(right: number, wrong: number): Promise<void> {
  for (let turn = 0; turn < right; turn += 1)
    await fireEvent.press(screen.getByRole("button", { name: "Answer right" }));
  for (let turn = 0; turn < wrong; turn += 1)
    await fireEvent.press(screen.getByRole("button", { name: "Answer wrong" }));
}

describe("CheckpointScreen", () => {
  beforeEach(() => {
    dataState.engineAnswers = [...SECTION_MASTERED];
    recordAnswerMock.mockImplementation(recordIntoLog);
    mockDismissTo.mockClear();
  });

  afterEach(() => {
    recordAnswerMock.mockReset();
    dataState.engineAnswers = [];
  });

  it("is not open before its section is mastered", async () => {
    dataState.engineAnswers = [];
    await render(<CheckpointScreen />);
    expect(screen.getByText("This checkpoint is not open yet.")).toBeOnTheScreen();
  });

  it("asks 10 questions from the rungs it covers", async () => {
    await render(<CheckpointScreen />);
    expect(screen.getByText("1 / 10")).toBeOnTheScreen();
  });

  it("passes at 8 of 10, records one whole attempt and opens the next section", async () => {
    const view = await render(<CheckpointScreen />);
    await answer(8, 2);
    expect(screen.getByText("Checkpoint passed")).toBeOnTheScreen();
    const recorded = recordAnswerMock.mock.calls.map(([input]) => input as AnswerInput);
    expect(recorded).toHaveLength(10);
    expect(recorded.every((input) => input.context === "checkpoint" && input.checkpointId === FIRST.id)).toBe(true);
    expect(recorded.every((input) => FIRST.coveredNodeIds.includes(input.nodeId))).toBe(true);
    expect(isCheckpointPassed(dataState.engineAnswers, FIRST.id)).toBe(true);
    const plan = planPath(GRAPH, AREA, dataState.engineAnswers, new Date());
    const nextSection = plan.items.find((item) => item.kind === "node" && !FIRST.sectionNodeIds.includes(item.nodeId));
    expect(nextSection).toEqual(expect.objectContaining({ status: "open" }));
    await fireEvent.press(screen.getByRole("button", { name: /path/i }));
    // A pass leaves after its short bounce.
    await waitFor(() => expect(mockDismissTo).toHaveBeenCalledWith(`/area/${AREA}`), { timeout: 3000 });
    // Leaving after the attempt is written adds nothing.
    await view.unmount();
    expect(recordAnswerMock).toHaveBeenCalledTimes(10);
  });

  it("fails at 7 of 10 and keeps the next section locked", async () => {
    await render(<CheckpointScreen />);
    await answer(7, 3);
    expect(screen.getByText("Not this time")).toBeOnTheScreen();
    expect(screen.getByText(/You need 8 right to pass/)).toBeOnTheScreen();
    expect(isCheckpointPassed(dataState.engineAnswers, FIRST.id)).toBe(false);
    const plan = planPath(GRAPH, AREA, dataState.engineAnswers, new Date());
    expect(plan.next).toEqual(expect.objectContaining({ kind: "checkpoint", checkpointId: FIRST.id }));
  });

  it("records a run left halfway as practice, so it cannot spoil the next attempt", async () => {
    const view = await render(<CheckpointScreen />);
    await answer(4, 0);
    expect(recordAnswerMock).not.toHaveBeenCalled();
    await view.unmount();
    const recorded = recordAnswerMock.mock.calls.map(([input]) => input as AnswerInput);
    expect(recorded).toHaveLength(4);
    expect(recorded.every((input) => input.context !== "checkpoint" && input.checkpointId === undefined)).toBe(true);

    // A full attempt afterwards is judged on its own 10 answers.
    recordAnswerMock.mockClear();
    await render(<CheckpointScreen />);
    await answer(8, 2);
    expect(isCheckpointPassed(dataState.engineAnswers, FIRST.id)).toBe(true);
  });
});
