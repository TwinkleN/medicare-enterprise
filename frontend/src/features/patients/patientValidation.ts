
import type { Patient } from "../../types/patient";

// Defines validation errors for the Add Patient form.
export interface PatientFormErrors {
  name: string;
  age: string;
  gender: string;
  department: string;
}

// Defines the form values before they are submitted to the API.
export interface PatientFormValues {
  name: string;
  age: string;
  gender: string;
  department: string;
  status: string;
}

// Validates patient form values and returns field-level errors.
export const validatePatientForm = (
  values: PatientFormValues
): PatientFormErrors => {
  const errors: PatientFormErrors = {
    name: "",
    age: "",
    gender: "",
    department: "",
  };

  // Validate patient name.
  const name = values.name.trim();

  if (!name) {
    errors.name = "Patient name is required.";
  } else if (name.length < 2) {
    errors.name = "Patient name must contain at least 2 characters.";
  }

  // Validate patient age.
  const age = Number(values.age);

  if (!values.age.trim()) {
    errors.age = "Patient age is required.";
  } else if (!Number.isInteger(age) || age < 1 || age > 120) {
    errors.age = "Age must be a whole number between 1 and 120.";
  }

  // Validate gender against the supported patient options.
  const validGenders: Patient["gender"][] = [
    "Male",
    "Female",
    "Other",
  ];

  if (!validGenders.includes(values.gender as Patient["gender"])) {
    errors.gender = "Please select a valid gender.";
  }

  // Validate department selection.
  if (!values.department.trim()) {
    errors.department = "Please select a department.";
  }

  return errors;
};

// Returns true when no validation errors exist.
export const isPatientFormValid = (
  errors: PatientFormErrors
): boolean => Object.values(errors).every((error) => error === "");
