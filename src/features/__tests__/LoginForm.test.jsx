import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import LoginForm from "../LoginForm";
import * as api from "../../api/auth";

jest.mock("../../api/auth");

afterEach(() => {
  jest.clearAllMocks();
});

const renderLoginForm = () =>
  render(
    <MemoryRouter
      future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
    >
      <LoginForm />
    </MemoryRouter>,
  );

describe("LoginForm", () => {
  describe("happy path", () => {
    // Protects the basic form structure so users can still find the fields and submit button.
    test("renders the email input, password input, and submit button", () => {
      renderLoginForm();

      expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/password/i)).toBeInTheDocument();
      expect(
        screen.getByRole("button", { name: /sign in/i }),
      ).toBeInTheDocument();
    });

    // Protects the submission payload so the login API receives the exact credentials the user typed.
    test("calls the API with the typed email and password values", async () => {
      api.loginUser.mockResolvedValue({
        user: { name: "Aisha" },
        token: "abc123",
      });
      const user = userEvent.setup();

      renderLoginForm();

      await user.type(screen.getByLabelText(/email/i), "aisha@example.com");
      await user.type(screen.getByLabelText(/password/i), "password123");
      await user.click(screen.getByRole("button", { name: /sign in/i }));

      await waitFor(() => {
        expect(api.loginUser).toHaveBeenCalledWith({
          email: "aisha@example.com",
          password: "password123",
        });
      });
    });

    // Protects the loading state so the user gets feedback while the login request is pending.
    test("shows a disabled loading button while the API call is in progress", async () => {
      let resolveLogin;
      api.loginUser.mockImplementation(
        () =>
          new Promise((resolve) => {
            resolveLogin = resolve;
          }),
      );
      const user = userEvent.setup();

      renderLoginForm();

      await user.type(screen.getByLabelText(/email/i), "aisha@example.com");
      await user.type(screen.getByLabelText(/password/i), "password123");
      await user.click(screen.getByRole("button", { name: /sign in/i }));

      expect(screen.getByRole("button", { name: /loading/i })).toBeDisabled();

      resolveLogin({ user: { name: "Aisha" }, token: "abc123" });

      await waitFor(() => {
        expect(screen.getByRole("button", { name: /sign in/i })).toBeEnabled();
      });
    });
  });

  describe("failure cases", () => {
    // Protects the error path so users still see a useful message when credentials are rejected.
    test("shows the API error message when login fails", async () => {
      api.loginUser.mockRejectedValue(new Error("Invalid credentials"));
      const user = userEvent.setup();

      renderLoginForm();

      await user.type(screen.getByLabelText(/email/i), "wrong@example.com");
      await user.type(screen.getByLabelText(/password/i), "wrongpassword");
      await user.click(screen.getByRole("button", { name: /sign in/i }));

      await waitFor(() => {
        expect(screen.getByText(/invalid credentials/i)).toBeInTheDocument();
      });
    });
  });

  describe("edge cases", () => {
    // Protects the validation short-circuit so empty form submits do not hit the API.
    test("does not call the API when the form fields are empty", async () => {
      const user = userEvent.setup();

      renderLoginForm();

      await user.click(screen.getByRole("button", { name: /sign in/i }));

      expect(api.loginUser).not.toHaveBeenCalled();
    });
  });
});
