import { describe, expect, it } from "vitest";
import {
  isPatientFormValid,
  validatePatientForm,
} from "./patientValidation";

import type { PatientFormValues } from "./patientValidation";

const validPatient: PatientFormValues = {
  name: "Twinkle Suthar",
  age: "35",
  gender: "Male",
  department: "Cardiology",
  status: "Active",
};

describe("validatePatientForm", () => {
  it("returns no errors for valid patient data", () => {
    const errors = validatePatientForm(validPatient);

    expect(isPatientFormValid(errors)).toBe(true);
  });

  it("requires a patient name", () => {
    const errors = validatePatientForm({
      ...validPatient,
      name: " ",
    });

    expect(errors.name).toBe("Patient name is required.");
  });

  it("rejects names shorter than two characters", () => {
    const errors = validatePatientForm({
      ...validPatient,
      name: "A",
    });

    expect(errors.name).toBe(
      "Patient name must contain at least 2 characters.",
    );
  });

  it("rejects invalid ages", () => {
    const invalidAges = ["0", "121", "25.5", "abc"];

    invalidAges.forEach((age) => {
      const errors = validatePatientForm({
        ...validPatient,
        age,
      });

      expect(errors.age).toBe(
        "Age must be a whole number between 1 and 120.",
      );
    });
  });

  it("requires an age", () => {
    const errors = validatePatientForm({
      ...validPatient,
      age: "",
    });

    expect(errors.age).toBe("Patient age is required.");
  });

  it("rejects an invalid gender", () => {
    const errors = validatePatientForm({
      ...validPatient,
      gender: "Unknown",
    });

    expect(errors.gender).toBe("Please select a valid gender.");
  });

  it("requires a department", () => {
    const errors = validatePatientForm({
      ...validPatient,
      department: " ",
    });

    expect(errors.department).toBe("Please select a department.");
  });
});