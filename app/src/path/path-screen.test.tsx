import { fireEvent, render, screen } from "@testing-library/react-native";
import PathScreen from "@/app/index";
import { DISCLAIMER } from "@/components/disclaimer";
import { RepositoryProvider } from "@/screen-data/repository-context";
import { createStubRepository } from "@/screen-data/stub-repository";

const mockPush = jest.fn();
jest.mock("expo-router", () => ({ useRouter: () => ({ push: mockPush }) }));

async function renderPath() {
  await render(
    <RepositoryProvider repository={createStubRepository()}>
      <PathScreen />
    </RepositoryProvider>,
  );
}

describe("PathScreen", () => {
  beforeEach(() => mockPush.mockClear());

  it("shows the area, the next rung and the disclaimer", async () => {
    await renderPath();
    expect(await screen.findByRole("header", { name: "Personal finance" })).toBeOnTheScreen();
    expect(screen.getByText("Next rung")).toBeOnTheScreen();
    expect(screen.getByText(DISCLAIMER)).toBeOnTheScreen();
  });

  it("opens the next lesson from the Climb button", async () => {
    await renderPath();
    await fireEvent.press(await screen.findByRole("button", { name: "Start Compound interest" }));
    expect(mockPush).toHaveBeenCalledWith("/lesson/compound-interest");
  });

  it("does not open a locked rung", async () => {
    await renderPath();
    const locked = await screen.findByRole("button", { name: "Index funds, locked" });
    expect(locked).toBeDisabled();
  });
});
