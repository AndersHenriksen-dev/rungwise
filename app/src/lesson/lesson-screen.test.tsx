import { fireEvent, render, screen } from "@testing-library/react-native";
import LessonScreen from "@/app/lesson/[nodeId]";
import { RepositoryProvider } from "@/screen-data/repository-context";
import { createStubRepository } from "@/screen-data/stub-repository";

const mockReplace = jest.fn();
jest.mock("expo-router", () => ({
  useRouter: () => ({ replace: mockReplace, back: jest.fn() }),
  useLocalSearchParams: () => ({ nodeId: "compound-interest" }),
}));

async function renderLesson() {
  await render(
    <RepositoryProvider repository={createStubRepository()}>
      <LessonScreen />
    </RepositoryProvider>,
  );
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
