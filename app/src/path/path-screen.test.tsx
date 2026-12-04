import { fireEvent, render, screen } from "@testing-library/react-native";
import PathScreen from "@/app/index";
import { DISCLAIMER } from "@/components/disclaimer";

const mockPush = jest.fn();
jest.mock("expo-router", () => ({ useRouter: () => ({ push: mockPush }) }));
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
    expect(mockPush).toHaveBeenCalledWith("/lesson/percentages");
  });

  it("does not open a locked rung", async () => {
    await render(<PathScreen />);
    expect(screen.getByRole("button", { name: "Compound interest, locked" })).toBeDisabled();
  });
});
