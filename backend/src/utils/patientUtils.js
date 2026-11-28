export const getActivePatients = (patients) => {
    return patients.filter((patient) => patient.status === 'Active')
};

export const getPatientsByDepartment = (patients, department) => {
    return patients.filter(patient => patient.department === department)
};

export const getPatientNames = (patients) => {
    return patients.map((patient) => patient.name)
}

export const getPatientById = (patients, id) => {
    return patients.find((patient) => patient.id === id)
};

export const getPatientCountByDepartment = (patients) => {
    const data = patients.reduce((acc, patient) => {
        acc[patient.department] = (acc[patient.department] || 0) + 1;
        return acc;
    }, {}
    );
    return data;
};
/**
1. reduce() processes every patient.
2. acc stores the department counts.
3. acc[patient.department] || 0 handles departments not encountered before.
4. return acc carries the accumulator to the next iteration.
5. {} initializes the accumulator.
6. return data returns the final result.
 */
