
import { useEffect, useState } from "react";
import { useAppDispatch, useAppSelector } from "../app/hooks";
import { fetchPatients } from "../features/patients/patientSlice";

function Patients() {
  const dispatch = useAppDispatch();
  const [search, setSearch] = useState("");

  const { patients, loading, error, total } = useAppSelector(
    (state) => state.patients
  );

  useEffect(() => {
    const timer = setTimeout(() => {
      dispatch(
        fetchPatients({
          search: search.trim() || undefined,
          page: 1,
          limit: 10,
        })
      );
    }, 400);

    return () => clearTimeout(timer);
  }, [dispatch, search]);

  return (
    <div>
      <h1>Patient Management</h1>

      <input
        type="text"
        placeholder="Search patients by name..."
        value={search}
        onChange={(event) => setSearch(event.target.value)}
      />

      {loading && <p>Loading patients...</p>}

      {error && <p role="alert">{error}</p>}

      {!loading && !error && (
        <>
          <p>Total patients: {total}</p>

          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Age</th>
                <th>Gender</th>
                <th>Department</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              {patients.map((patient) => (
                <tr key={patient.id}>
                  <td>{patient.id}</td>
                  <td>{patient.name}</td>
                  <td>{patient.age}</td>
                  <td>{patient.gender}</td>
                  <td>{patient.department}</td>
                  <td>{patient.status}</td>
                </tr>
              ))}
            </tbody>
          </table>

          {patients.length === 0 && <p>No patients found.</p>}
        </>
      )}
    </div>
  );
}

export default Patients;
