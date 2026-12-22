import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import PatientFormDialog from "./PatientFormDialog";

import type {
  PatientFormErrors,
  PatientFormValues,
} from "../patientValidation";

const formData: PatientFormValues = {
  name: "Twinkle Suthar",
  age: "35",
  gender: "Male",
  department: "Cardiology",
  status: "Active",
};

const formErrors: PatientFormErrors = {
  name: "",
  age: "",
  gender: "",
  department: "",
};

const createProps = () => ({
  open: true,
  onClose: vi.fn(),
  formData,
  formErrors,
  onFieldChange: vi.fn(),
  onFieldBlur: vi.fn(),
  onSubmit: vi.fn(),
  title: "Add Patient",
  submitLabel: "Save Patient",
});

describe("PatientFormDialog", () => {
  it("renders the dialog with its title and submit button", () => {
    render(<PatientFormDialog {...createProps()} />);

    expect(
      screen.getByRole("heading", { name: "Add Patient" }),
    ).toBeInTheDocument();

    expect(
      screen.getByRole("button", { name: "Save Patient" }),
    ).toBeInTheDocument();
  });

  it("displays the supplied form values", () => {
    render(<PatientFormDialog {...createProps()} />);

    expect(screen.getByDisplayValue("Twinkle Suthar")).toBeInTheDocument();
    expect(screen.getByDisplayValue("35")).toBeInTheDocument();
  });

  it("calls onFieldChange when the patient name changes", async () => {
    const user = userEvent.setup();
    const props = createProps();

    render(<PatientFormDialog {...props} />);

    const nameInput = screen.getByDisplayValue("Twinkle Suthar");

    await user.clear(nameInput);
    await user.type(nameInput, "Jane Smith");

    expect(props.onFieldChange).toHaveBeenCalled();
  });

  it("calls onSubmit when the form is submitted", async () => {
    const user = userEvent.setup();
    const props = createProps();

    render(<PatientFormDialog {...props} />);

    await user.click(
      screen.getByRole("button", { name: "Save Patient" }),
    );

    expect(props.onSubmit).toHaveBeenCalledTimes(1);
  });

  it("calls onClose when Cancel is clicked", async () => {
    const user = userEvent.setup();
    const props = createProps();

    render(<PatientFormDialog {...props} />);

    await user.click(screen.getByRole("button", { name: /cancel/i }));

    expect(props.onClose).toHaveBeenCalledTimes(1);
  });

  it("displays validation errors", () => {
    const props = createProps();

    props.formErrors.name = "Patient name is required.";

    render(<PatientFormDialog {...props} />);

    expect(
      screen.getByText("Patient name is required."),
    ).toBeInTheDocument();
  });

  it("does not render the dialog when closed", () => {
    render(
      <PatientFormDialog {...createProps()} open={false} />,
    );

    expect(
      screen.queryByRole("heading", { name: "Add Patient" }),
    ).not.toBeInTheDocument();
  });
});