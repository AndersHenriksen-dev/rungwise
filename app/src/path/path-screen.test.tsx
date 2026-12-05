import { fireEvent, render, screen } from "@testing-library/react-native";
import PathScreen from "@/app/area/[areaId]";
import { DISCLAIMER } from "@/components/disclaimer";
import { dataState } from "@/screen-data/data-mock";

const mockPush = jest.fn();
jest.mock("expo-router", () => ({
  useRouter: () => ({
    push: mockPush,
    dismissTo: jest.fn(),
    back: jest.fn(),
    canGoBack: () => true,
    replace: jest.fn(),
  }),
  useLocalSearchParams: () => ({ areaId: "sample-maths" }),
}));
jest.mock("@/data", () => jest.requireActual("@/screen-data/data-mock").dataMock);

describe("PathScreen", () => {
  beforeEach(() => mockPush.mockClear());

  it("shows the area, the engine's next rung and the disclaimer", async () => {
    await render(<PathScreen />);
    expect(screen.getByRole("header", { name: "Money maths" })).toBeOnTheScreen();
    expect(screen.getByText("Next rung")).toBeOnTheScreen();
    expect(screen.getByText(DISCLAIMER)).toBeOnTheScreen();
  });

  it("opens the next lesson from the Climb button", async () => {
    await render(<PathScreen />);
    await fireEvent.press(screen.getByRole("button", { name: "Start Percentages" }));
    expect(mockPush).toHaveBeenCalledWith("/lesson/percentages?area=sample-maths");
  });

  it("does not open a locked rung", async () => {
    await render(<PathScreen />);
    expect(screen.getByRole("button", { name: "Compound interest, locked" })).toBeDisabled();
  });

  it("shows a passed sitting as a step on the rung before the next rung opens", async () => {
    dataState.engineAnswers = Array.from({ length: 4 }, (_, index) => ({
      nodeId: "percentages",
      depth: "remember" as const,
      correct: true,
      answeredAt: new Date(Date.UTC(2026, 0, 1, 12, index)),
      context: "lesson" as const,
    }));
    try {
      await render(<PathScreen />);
      expect(screen.getByRole("button", { name: "Percentages, Now, 1 of 3 steps done" })).toBeOnTheScreen();
      expect(screen.getByText(/Step 2 of 3\./)).toBeOnTheScreen();
      expect(screen.getByRole("button", { name: "Growth rates, locked" })).toBeDisabled();
    } finally {
      dataState.engineAnswers = [];
    }
  });
});
