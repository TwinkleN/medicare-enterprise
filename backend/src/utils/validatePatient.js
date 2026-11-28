
export const validatePatient = (patient) => {
    const errors = [];

    if (!patient.name || typeof patient.name !== "string" || !patient.name.trim()) {
        errors.push("Patient name is required");
    }

    if (
        patient.age === undefined ||
        !Number.isInteger(patient.age) ||
        patient.age <= 0 ||
        patient.age > 120
    ) {
        errors.push("Age must be an integer between 1 and 120");
    }

    const allowedGenders = ["male", "female", "other"];

    if (
        !patient.gender ||
        !allowedGenders.includes(patient.gender.toLowerCase())
    ) {
        errors.push("Gender must be Male, Female, or Other");
    }

    if (!patient.department || typeof patient.department !== "string" || !patient.department.trim()) {
        errors.push("Department is required");
    }

    return errors;
};
