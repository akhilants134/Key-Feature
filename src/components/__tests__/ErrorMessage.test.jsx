import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import ErrorMessage from "../ErrorMessage";

describe("ErrorMessage", () => {
  describe("happy path", () => {
    // Protects the visible error text so users can see what went wrong.
    test("renders the message prop text", () => {
      render(<ErrorMessage message="Something went wrong" />);

      expect(screen.getByText(/something went wrong/i)).toBeInTheDocument();
    });

    // Protects the retry affordance so users can re-run the failed action.
    test("renders a Try again button and calls onRetry when clicked", async () => {
      const handleRetry = jest.fn();
      const user = userEvent.setup();

      render(
        <ErrorMessage message="Something went wrong" onRetry={handleRetry} />,
      );

      await user.click(screen.getByRole("button", { name: /try again/i }));

      expect(handleRetry).toHaveBeenCalledTimes(1);
    });
  });

  describe("edge cases", () => {
    // Protects the no-retry branch so the component stays minimal when recovery is unavailable.
    test("does not render a retry button when onRetry is missing", () => {
      render(<ErrorMessage message="Something went wrong" />);

      expect(
        screen.queryByRole("button", { name: /try again/i }),
      ).not.toBeInTheDocument();
    });
  });
});
