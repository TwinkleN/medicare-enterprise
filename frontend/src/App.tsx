
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Patients from "./pages/Patients";

function Dashboard() {
  return <h1>MediCare Dashboard</h1>;
}

function Appointments() {
  return <h1>Appointment Management</h1>;
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/patients" element={<Patients />} />
        <Route path="/appointments" element={<Appointments />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
