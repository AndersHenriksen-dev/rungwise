import { render, screen } from "@testing-library/react-native";
import { DISCLAIMER, PathPlaceholder } from "./path-placeholder";

describe("PathPlaceholder", () => {
  it("shows the app name and the disclaimer", async () => {
    await render(<PathPlaceholder />);
    expect(screen.getByRole("header", { name: "Rungwise" })).toBeOnTheScreen();
    expect(screen.getByText(DISCLAIMER)).toBeOnTheScreen();
  });
});
