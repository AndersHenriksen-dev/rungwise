import { fireEvent, render, screen } from "@testing-library/react-native";
import LessonScreen from "@/app/lesson/[nodeId]";

const mockReplace = jest.fn();
jest.mock("expo-router", () => ({
  useRouter: () => ({ replace: mockReplace, back: jest.fn() }),
  useLocalSearchParams: () => ({ nodeId: "compound-interest" }),
}));
jest.mock("@/data", () => jest.requireActual("@/screen-data/data-mock").dataMock);

async function renderLesson() {
  await render(<LessonScreen />);
  return screen.findByRole("header", { name: "Compound interest" });
}

const scrollTo = (y: number) =>
  fireEvent.scroll(screen.getByTestId("lesson-scroll"), {
    nativeEvent: {
      contentOffset: { x: 0, y },
      contentSize: { width: 390, height: 3000 },
      layoutMeasurement: { width: 390, height: 700 },
    },
  });

describe("LessonScreen", () => {
  it("renders a lesson longer than one screen, to its last section", async () => {
    await renderLesson();
    expect(screen.getByRole("header", { name: "What to remember" })).toBeOnTheScreen();
  });

  it("says when to use the lesson and ends with its toolkit card", async () => {
    await renderLesson();
    expect(screen.getByText(/you compare savings or loan rates/)).toBeOnTheScreen();
    expect(screen.getByRole("header", { name: "Compound growth and the rule of 72" })).toBeOnTheScreen();
    expect(screen.getByText("Toolkit")).toBeOnTheScreen();
  });

  it("stars the card with Save", async () => {
    await renderLesson();
    await fireEvent.press(screen.getByRole("button", { name: "Save card" }));
    expect(screen.getByRole("button", { name: "Remove from saved" })).toBeOnTheScreen();
  });

  it("cites the lesson's sources", async () => {
    await renderLesson();
    expect(screen.getByText("Compound interest, Wikipedia")).toBeOnTheScreen();
  });

  it("fills the reading progress bar as the lesson scrolls", async () => {
    await renderLesson();
    const progress = screen.getByRole("progressbar", { name: "Reading progress" });
    expect(progress).toHaveAccessibilityValue({ now: 0 });
    await scrollTo(1150);
    expect(progress).toHaveAccessibilityValue({ now: 50 });
  });

  it("keeps Start questions available without scrolling to the end", async () => {
    await renderLesson();
    await fireEvent.press(screen.getByRole("button", { name: "Start questions" }));
    expect(mockReplace).toHaveBeenCalledWith("/practice/compound-interest");
  });
});
