import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import Login from "./Login";

const successfulResponse = (data = {}) => ({
  ok: true,
  json: async () => data,
});

afterEach(() => {
  jest.restoreAllMocks();
});

test("requests a password reset without changing the generic confirmation", async () => {
  const fetchMock = jest.spyOn(global, "fetch").mockResolvedValue(successfulResponse({
    message: "If an account uses that email address, a password reset link has been sent.",
  }));
  render(<Login onLogin={jest.fn()} />);

  fireEvent.click(screen.getByRole("button", { name: /forgot password/i }));
  fireEvent.change(screen.getByPlaceholderText(/email address/i), { target: { value: "student@example.com" } });
  fireEvent.click(screen.getByRole("button", { name: /send reset link/i }));

  await waitFor(() => expect(fetchMock).toHaveBeenCalledWith("/password-reset/request", expect.objectContaining({
    method: "POST",
    body: JSON.stringify({ email: "student@example.com" }),
  })));
  expect(await screen.findByText(/if an account uses that email/i)).toBeInTheDocument();
});

test("resets a password only with matching new-password fields", async () => {
  const onResetComplete = jest.fn();
  const fetchMock = jest.spyOn(global, "fetch").mockResolvedValue(successfulResponse({}));
  render(<Login
    initialMode="reset-password"
    resetToken="signed-reset-token"
    onLogin={jest.fn()}
    onResetComplete={onResetComplete}
  />);

  fireEvent.change(screen.getByPlaceholderText("New Password"), { target: { value: "RecoveredPass2!" } });
  fireEvent.change(screen.getByPlaceholderText("Confirm New Password"), { target: { value: "RecoveredPass2!" } });
  fireEvent.click(screen.getByRole("button", { name: /^reset password/i }));

  await waitFor(() => expect(fetchMock).toHaveBeenCalledWith("/password-reset/confirm", expect.objectContaining({
    method: "POST",
    body: JSON.stringify({ token: "signed-reset-token", password: "RecoveredPass2!" }),
  })));
  await waitFor(() => expect(onResetComplete).toHaveBeenCalled());
  expect(await screen.findByText(/password reset successfully/i)).toBeInTheDocument();
});
