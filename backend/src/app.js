
import express from "express";
import cors from "cors";
import patientRoutes from "./routes/patientRoutes.js";

const app = express();
app.use(cors({
    origin: "http://localhost:5173"
}));
app.use(express.json());

// Health check
app.get("/api/health", (req, res) => {
    res.status(200).json({
        success: true,
        message: "MediCare backend is running"
    });
});

// Patient APIs
app.use("/api/patients", patientRoutes);

// Centralized error-handling middleware
app.use((err, req, res, next) => {
    console.error(err.stack);

    res.status(err.status || 500).json({
        success: false,
        message: err.message || "Internal server error"
    });
});


export default app;
