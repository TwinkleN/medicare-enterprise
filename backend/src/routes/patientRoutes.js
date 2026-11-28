
import express from "express";
import { searchPatients } from "../features/patients/patientService.js";
import { validatePatient } from "../utils/validatePatient.js";

import {    
    getPatientById,
    createPatient,
    updatePatient,
    deletePatient
} from "../features/patients/patientService.js";

const router = express.Router();

// GET all patients
router.get("/", (req, res) => {
    const {
        search,
        department,
        status,
        page = "1",
        limit = "10"
    } = req.query;

    const result = searchPatients({
        search,
        department,
        status,
        page: Math.max(1, Number(page) || 1),
        limit: Math.min(100, Math.max(1, Number(limit) || 10))
    });

    res.status(200).json({
        success: true,
        ...result
    });
});

// GET patient by ID
router.get("/:id", (req, res) => {
    const patient = getPatientById(req.params.id);

    if (!patient) {
        return res.status(404).json({
            success: false,
            message: "Patient not found"
        });
    }

    res.status(200).json({
        success: true,
        data: patient
    });
});

// CREATE patient

router.post("/", (req, res) => {
    const errors = validatePatient(req.body);

    if (errors.length > 0) {
        return res.status(400).json({
            success: false,
            errors
        });
    }

    const newPatient = createPatient(req.body);

    res.status(201).json({
        success: true,
        message: "Patient created successfully",
        data: newPatient
    });
});


// UPDATE patient
router.put("/:id", (req, res) => {
    const errors = validatePatient(req.body);

    if (errors.length > 0) {
        return res.status(400).json({
            success: false,
            errors
        });
    }

    const updatedPatient = updatePatient(req.params.id, req.body);

    if (!updatedPatient) {
        return res.status(404).json({
            success: false,
            message: "Patient not found"
        });
    }

    res.status(200).json({
        success: true,
        message: "Patient updated successfully",
        data: updatedPatient
    });
});


// DELETE patient
router.delete("/:id", (req, res) => {
    const deleted = deletePatient(req.params.id);

    if (!deleted) {
        return res.status(404).json({
            success: false,
            message: "Patient not found"
        });
    }

    res.status(200).json({
        success: true,
        message: "Patient deleted successfully"
    });
});

export default router;
