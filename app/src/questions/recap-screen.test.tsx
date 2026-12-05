import type { AnswerEvent } from "@rungwise/schema";
import { fireEvent, render, screen } from "@testing-library/react-native";
import RecapScreen from "@/app/(tabs)/recap";
import { dataState } from "@/screen-data/data-mock";

jest.mock("expo-router", () => ({ useFocusEffect: jest.fn() }));
jest.mock("@/data", () => jest.requireActual("@/screen-data/data-mock").dataMock);
jest.mock("expo-haptics", () => ({
  notificationAsync: jest.fn(() => Promise.resolve()),
  NotificationFeedbackType: { Success: "success", Error: "error" },
}));

const SHARE_ANSWER: AnswerEvent = {
  id: "a1",
  questionId: "percentages/share",
  nodeId: "percentages",
  depth: "remember",
  format: "multipleChoice",
  context: "lesson",
  correct: true,
  answeredAt: "2026-12-01T08:00:00Z",
  deviceId: "test",
};

beforeEach(() => {
  globalThis.localStorage?.clear();
  dataState.log = [];
});

describe("RecapScreen", () => {
  it("cannot start a recap before any lesson is studied", async () => {
    await render(<RecapScreen />);
    expect(screen.getByRole("button", { name: "Recap All of Finance, Nothing studied here yet" })).toBeDisabled();
  });

  it("names where each question comes from and returns to it after re-reading the lesson", async () => {
    dataState.log = [SHARE_ANSWER];
    await render(<RecapScreen />);
    await fireEvent.press(screen.getByRole("button", { name: "Recap Money maths, 1 lesson to recap" }));
    expect(screen.getByText(/Money maths · Percentages/)).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole("button", { name: "300 kr" }));
    await fireEvent.press(screen.getByRole("button", { name: "Re-read the lesson" }));
    expect(screen.getByRole("header", { name: "Percentages" })).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole("button", { name: "Back to the recap" }));
    expect(screen.getByRole("button", { name: "Check" })).toBeEnabled();
  });
});
