import { render, screen } from "@testing-library/react";
import AddSubject from "./AddSubject";

test("offers a keyboard-accessible subject form with clear first-step wording", () => {
  render(<AddSubject onAdd={jest.fn()} subjects={[]} />);

  expect(screen.getByLabelText(/subject name/i)).toBeInTheDocument();
  expect(screen.getByLabelText(/exam date/i)).toBeInTheDocument();
  expect(screen.getByRole("button", { name: /^add subject$/i })).toBeInTheDocument();
});
