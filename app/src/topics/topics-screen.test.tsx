import { fireEvent, render, screen } from "@testing-library/react-native";
import TopicScreen from "@/app/index";

const mockPush = jest.fn();
jest.mock("expo-router", () => ({ useRouter: () => ({ push: mockPush }) }));
jest.mock("@/data", () => jest.requireActual("@/screen-data/data-mock").dataMock);
jest.mock("expo-sqlite/localStorage/install", () => ({}));

beforeEach(() => {
  mockPush.mockClear();
  globalThis.localStorage?.clear();
});

describe("TopicScreen", () => {
  it("opens on the first topic and shows it top left", async () => {
    await render(<TopicScreen />);
    expect(screen.getByRole("button", { name: "Current topic Finance. Open topics" })).toBeOnTheScreen();
  });

  it("opens an installed area's path", async () => {
    await render(<TopicScreen />);
    await fireEvent.press(screen.getByRole("button", { name: /^Money maths, 0 of 8 lessons mastered/ }));
    expect(mockPush).toHaveBeenCalledWith("/area/sample-maths");
  });

  it("switches topic from the drawer, and closes it", async () => {
    await render(<TopicScreen />);
    await fireEvent.press(screen.getByRole("button", { name: "Current topic Finance. Open topics" }));
    await fireEvent.press(screen.getByRole("button", { name: /^AI, coming soon/ }));
    expect(screen.getByRole("button", { name: "Current topic AI. Open topics" })).toBeOnTheScreen();
    expect(screen.queryByRole("button", { name: "Close topics" })).toBeNull();
    expect(screen.getByRole("button", { name: "LLMOps, coming soon" })).toBeDisabled();
  });
});
