import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Button from "../Button";

describe("Button", () => {
  describe("happy path", () => {
    // Protects the label-to-text contract so the button stays readable to users.
    test("renders the label prop as button text", () => {
      render(<Button label="Submit" />);

      expect(
        screen.getByRole("button", { name: /submit/i }),
      ).toBeInTheDocument();
    });

    // Protects the click handler wiring so user interactions still reach the parent.
    test("calls onClick exactly once when clicked", async () => {
      const handleClick = jest.fn();
      const user = userEvent.setup();

      render(<Button label="Click me" onClick={handleClick} />);

      await user.click(screen.getByRole("button", { name: /click me/i }));

      expect(handleClick).toHaveBeenCalledTimes(1);
    });
  });

  describe("edge cases", () => {
    // Protects the disabled state so the button cannot trigger actions when it should not.
    test("does not call onClick when disabled and exposes the disabled attribute", async () => {
      const handleClick = jest.fn();
      const user = userEvent.setup();

      render(<Button label="Submit" disabled onClick={handleClick} />);

      const button = screen.getByRole("button", { name: /submit/i });
      expect(button).toBeDisabled();

      await user.click(button);

      expect(handleClick).not.toHaveBeenCalled();
    });
  });
});
