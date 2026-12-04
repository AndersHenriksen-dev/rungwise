import { fireEvent, render, screen } from "@testing-library/react-native";
import { Button } from "./button";

describe("Button", () => {
  it("calls onPress when tapped", async () => {
    const onPress = jest.fn();
    await render(<Button label="Check" onPress={onPress} />);
    await fireEvent.press(screen.getByRole("button", { name: "Check" }));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it("does nothing while disabled", async () => {
    const onPress = jest.fn();
    await render(<Button label="Check" onPress={onPress} disabled />);
    await fireEvent.press(screen.getByRole("button", { name: "Check" }));
    expect(onPress).not.toHaveBeenCalled();
  });
});
