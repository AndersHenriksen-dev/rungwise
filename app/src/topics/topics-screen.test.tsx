import { fireEvent, render, screen } from "@testing-library/react-native";
import TopicScreen from "@/app/(tabs)/index";
import { dataState, SAMPLE_AREAS } from "@/screen-data/data-mock";

const mockPush = jest.fn();
jest.mock("expo-router", () => ({ useRouter: () => ({ push: mockPush }) }));
jest.mock("@/data", () => jest.requireActual("@/screen-data/data-mock").dataMock);

beforeEach(() => {
  mockPush.mockClear();
  dataState.areas = SAMPLE_AREAS;
  globalThis.localStorage?.clear();
});

describe("TopicScreen", () => {
  it("opens on the first topic and shows it top left", async () => {
    await render(<TopicScreen />);
    expect(screen.getByRole("button", { name: "Current topic Finance. Open topics" })).toBeOnTheScreen();
  });

  it("opens an installed area's path", async () => {
    await render(<TopicScreen />);
    await fireEvent.press(screen.getByRole("button", { name: /^Money maths, 0 of 8 lessons done/ }));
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

  it("says lessons arrive once online when a fresh install has none", async () => {
    dataState.areas = [];
    await render(<TopicScreen />);
    expect(screen.getByText(/Lessons download the first time the app is online/)).toBeOnTheScreen();
  });
});
