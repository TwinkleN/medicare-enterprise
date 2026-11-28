
import { patients as initialPatients } from "../../data/patients.js";

let patients = [...initialPatients];

// Get all patients
export const getAllPatients = () => {
    return patients;
};

// Get patient by ID
export const getPatientById = (id) => {
    return patients.find(patient => patient.id === Number(id));
};

// Create patient
export const createPatient = (patientData) => {
    const newPatient = {
        id: patients.length
            ? Math.max(...patients.map(patient => patient.id)) + 1
            : 1,
        ...patientData
    };

    patients.push(newPatient);
    return newPatient;
};

// Update patient
export const updatePatient = (id, updatedData) => {
    const index = patients.findIndex(
        patient => patient.id === Number(id)
    );

    if (index === -1) return null;

    patients[index] = {
        ...patients[index],
        ...updatedData
    };

    return patients[index];
};

// Delete patient
export const deletePatient = (id) => {
    const index = patients.findIndex(
        patient => patient.id === Number(id)
    );

    if (index === -1) return false;

    patients.splice(index, 1);
    return true;
};


export const searchPatients = ({
    search,
    department,
    status,
    page = 1,
    limit = 10
}) => {
    let result = [...patients];

    // Search by patient name
    /* if (search) {
         result = result.filter(patient =>
             patient.name.toLowerCase().includes(search.toLowerCase())
         );
    }*/
    if (search) {
        const searchTerm = search.toLowerCase().trim();

        result = result.filter(patient =>
            patient.name
                .toLowerCase()
                .split(/\s+/)
                .some(namePart => namePart === searchTerm)
        );
    }

    // Filter by department
    if (department) {
        result = result.filter(
            patient =>
                patient.department.toLowerCase() ===
                department.trim().toLowerCase()
        );
    }

    // Filter by status
    if (status) {
        result = result.filter(
            patient =>
                patient.status.toLowerCase() ===
                status.trim().toLowerCase()
        );
    }

    const total = result.length;
    const startIndex = (page - 1) * limit;

    const paginatedPatients = result.slice(
        startIndex,
        startIndex + limit
    );

    return {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
        data: paginatedPatients
    };
};
