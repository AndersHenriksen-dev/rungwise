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
  // Focus runs once on mount here, as when the path first opens.
  useFocusEffect: (effect: () => void) => jest.requireActual("react").useEffect(effect, [effect]),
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

  it("opens the next rung after one passed sitting", async () => {
    dataState.engineAnswers = [true, true, true, false].map((correct, index) => ({
      nodeId: "percentages",
      depth: "remember" as const,
      correct,
      answeredAt: new Date(Date.now() - (4 - index) * 60_000),
      context: "lesson" as const,
    }));
    try {
      await render(<PathScreen />);
      expect(screen.getByRole("button", { name: "Percentages, Done, level 1 of 5" })).toBeEnabled();
      expect(screen.getByRole("button", { name: "Growth rates, Now" })).toBeEnabled();
      expect(screen.getByRole("button", { name: "Start Growth rates" })).toBeOnTheScreen();
    } finally {
      dataState.engineAnswers = [];
    }
  });

  it("offers the checkpoint once the first section is mastered, and opens it from the Climb button", async () => {
    const section = ["percentages", "growth-rates", "compound-interest", "rule-of-72"];
    dataState.engineAnswers = section.flatMap((nodeId, node) =>
      Array.from({ length: 4 }, (_, turn) => ({
        nodeId,
        depth: "apply" as const,
        correct: true,
        answeredAt: new Date(Date.UTC(2026, 0, 1, 12, node * 4 + turn)),
        context: "lesson" as const,
      })),
    );
    try {
      await render(<PathScreen />);
      await fireEvent.press(screen.getByRole("button", { name: "Start Checkpoint 1" }));
      expect(mockPush).toHaveBeenCalledWith(expect.stringMatching(/^\/checkpoint\/[a-z0-9-]+\?area=sample-maths$/));
    } finally {
      dataState.engineAnswers = [];
    }
  });
});
