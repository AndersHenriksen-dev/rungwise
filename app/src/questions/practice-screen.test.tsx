import { fireEvent, render, screen } from "@testing-library/react-native";
import PracticeScreen from "@/app/practice/[nodeId]";
import type { AnswerInput } from "@/data/answers";
import { dataState, recordAnswerMock } from "@/screen-data/data-mock";

jest.mock("expo-router", () => ({
  useRouter: () => ({ back: jest.fn(), dismissTo: jest.fn() }),
  useLocalSearchParams: () => ({ nodeId: "percentages" }),
}));
jest.mock("@/data", () => jest.requireActual("@/screen-data/data-mock").dataMock);
jest.mock("expo-haptics", () => ({
  notificationAsync: jest.fn(() => Promise.resolve()),
  NotificationFeedbackType: { Success: "success", Error: "error" },
}));

describe("PracticeScreen", () => {
  it("runs a sitting from the node's questions and records each answer", async () => {
    await render(<PracticeScreen />);
    expect(screen.getByText(/1 \/ 4/)).toBeOnTheScreen();
    // A fresh node practises its lowest depth, remember: the multiple choice on 12% of 2,500 kr, 4 times.
    await fireEvent.press(screen.getByRole("button", { name: "300 kr" }));
    await fireEvent.press(screen.getByRole("button", { name: "Check" }));
    await fireEvent.press(screen.getByRole("button", { name: "Continue" }));
    expect(recordAnswerMock).toHaveBeenCalledWith(
      expect.objectContaining({
        questionId: "percentages/share",
        nodeId: "percentages",
        context: "lesson",
        correct: true,
        response: expect.objectContaining({ format: "multipleChoice" }),
      }),
    );
  });

  it("shows a repeated question fresh on its next turn", async () => {
    await render(<PracticeScreen />);
    await fireEvent.press(screen.getByRole("button", { name: "300 kr" }));
    await fireEvent.press(screen.getByRole("button", { name: "Check" }));
    await fireEvent.press(screen.getByRole("button", { name: "Continue" }));
    expect(screen.getByText(/2 \/ 4/)).toBeOnTheScreen();
    expect(screen.getByRole("button", { name: "300 kr" })).toBeEnabled();
    expect(screen.queryByRole("button", { name: "Continue" })).toBeNull();
  });

  it("says how many steps are left before the next rung opens", async () => {
    // Recorded answers land in the log the screen reads, as they do in SQLite.
    recordAnswerMock.mockImplementation((input: AnswerInput) => {
      dataState.engineAnswers = [...dataState.engineAnswers, { ...input, answeredAt: new Date() }];
    });
    try {
      await render(<PracticeScreen />);
      for (let turn = 0; turn < 4; turn += 1) {
        await fireEvent.press(screen.getByRole("button", { name: "300 kr" }));
        await fireEvent.press(screen.getByRole("button", { name: "Check" }));
        await fireEvent.press(screen.getByRole("button", { name: "Continue" }));
      }
      expect(screen.getByText("Step 1 of 3 done. 2 more sittings open the next rung.")).toBeOnTheScreen();
    } finally {
      recordAnswerMock.mockReset();
      dataState.engineAnswers = [];
    }
  });
});
