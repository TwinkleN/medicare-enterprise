
import { useEffect, useState } from "react";

import {
  Box,
  Typography,
  TextField,
  MenuItem,
  Grid,
  Paper,
  InputAdornment,
  TableRow,
  TableCell,
  TableHead,
  TableContainer,
  Table,
  TableBody,
  Chip,
  Pagination,
  Button,
  Alert,
  Snackbar,
  Tooltip, IconButton
} from "@mui/material";

import AddIcon from "@mui/icons-material/Add";
import SearchIcon from "@mui/icons-material/Search";
// Reusable patient form dialog.
import PatientFormDialog from "../features/patients/components/PatientFormDialog";
import { useAppDispatch, useAppSelector } from "../app/hooks";
import { createPatient, fetchPatients, updatePatient, deletePatient } from "../features/patients/patientSlice";
import type { Patient } from "../types/patient";
// Patient form validation utilities and types.
import {
  validatePatientForm,
  isPatientFormValid,
} from "../features/patients/patientValidation";

import type {
  PatientFormErrors,
  PatientFormValues,
} from "../features/patients/patientValidation";
import ConfirmDialog from "../components/common/ConfirmDialog";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import DeleteIcon from "@mui/icons-material/Delete";

function Patients() {
  const dispatch = useAppDispatch();
  const [isDeleting, setIsDeleting] = useState(false);
  const [search, setSearch] = useState("");
  const [department, setDepartment] = useState("");
  const [status, setStatus] = useState("");
  const [openDialog, setOpenDialog] = useState(false);
  // Tracks whether the form is creating or editing a patient.
  const [editingPatient, setEditingPatient] = useState<Patient | null>(null);
  // Stores the patient selected for deletion.
  const [deletingPatient, setDeletingPatient] = useState<Patient | null>(null);
  // Holds the values entered in the Add Patient form.
  const [formData, setFormData] = useState<PatientFormValues>({
    name: "",
    age: "",
    gender: "",
    department: "",
    status: "Active",
  });

  // Stores field-level validation errors.
  const [formErrors, setFormErrors] = useState<PatientFormErrors>({
    name: "",
    age: "",
    gender: "",
    department: "",
  });
  const { patients, loading, error, total, page, totalPages, } = useAppSelector((state) => state.patients);

  // Controls the notification displayed after patient operations.
  const [notification, setNotification] = useState<{
    open: boolean;
    message: string;
    severity: "success" | "error";
  }>({
    open: false,
    message: "",
    severity: "success",
  });
  useEffect(() => {
    const timer = setTimeout(() => {
      dispatch(
        fetchPatients({
          search: search.trim() || undefined,
          department: department || undefined,
          status: status || undefined,
          page: 1,
          limit: 10,
        })
      );
    }, 400);

    return () => clearTimeout(timer);
  }, [dispatch, search, department, status]);

  const handlePageChange = (newPage: number) => {
    dispatch(
      fetchPatients({
        search: search.trim() || undefined,
        department: department || undefined,
        status: status || undefined,
        page: newPage,
        limit: 10,
      })
    );
  };

  // Opens the reusable form with the selected patient's existing details.
  const handleEditPatient = (patient: Patient): void => {
    setEditingPatient(patient);

    setFormData({
      name: patient.name,
      age: String(patient.age),
      gender: patient.gender,
      department: patient.department,
      status: patient.status,
    });

    // Clear validation errors from any previous form interaction.
    setFormErrors({
      name: "",
      age: "",
      gender: "",
      department: "",
    });

    setOpenDialog(true);
  };

  // Deletes the selected patient after confirmation.
  const handleDeletePatient = async (): Promise<void> => {
    if (!deletingPatient || isDeleting) return;

    setIsDeleting(true);

    try {
      await dispatch(deletePatient(deletingPatient.id)).unwrap();

      const nextTotal = total - 1;
      const nextTotalPages = Math.ceil(nextTotal / 10);
      const nextPage = page > nextTotalPages
        ? Math.max(1, nextTotalPages)
        : page;

      setDeletingPatient(null);

      dispatch(
        fetchPatients({
          search: search.trim() || undefined,
          department: department || undefined,
          status: status || undefined,
          page: nextPage,
          limit: 10,
        })
      );

      setNotification({
        open: true,
        message: "Patient deleted successfully.",
        severity: "success",
      });
    } catch (error) {
      setNotification({
        open: true,
        message: typeof error === "string"
          ? error
          : "Unable to delete patient. Please try again.",
        severity: "error",
      });
    } finally {
      setIsDeleting(false);
    }
  };

  // Validates the current form values and updates field-level errors.
  const validateForm = (): boolean => {
    const errors = validatePatientForm(formData);

    setFormErrors(errors);

    return isPatientFormValid(errors);
  };

  // Updates a field and revalidates it only if it has already displayed an error.
  const handleFieldChange = (
    field: keyof PatientFormValues,
    value: string
  ): void => {
    setFormData((previous) => ({
      ...previous,
      [field]: value,
    }));

    // Status does not have a field-level validation rule.
    if (field === "status" || !formErrors[field]) {
      return;
    }

    const errors = validatePatientForm({
      ...formData,
      [field]: value,
    });

    setFormErrors((previous) => ({
      ...previous,
      [field]: errors[field],
    }));
  };

  // Validates a field when the user leaves it.
  const handleFieldBlur = (
    field: keyof PatientFormErrors
  ): void => {
    validateField(field, formData[field]);
  };
  // Validates a single field when the user leaves it.
  const validateField = (
    field: keyof PatientFormErrors,
    value: string
  ): void => {
    const updatedValues = {
      ...formData,
      [field]: value,
    };

    const errors = validatePatientForm(updatedValues);

    setFormErrors((previous) => ({
      ...previous,
      [field]: errors[field],
    }));
  };

  // Handles validation and submission for both creating and editing patients.
  const handleSubmit = async (): Promise<void> => {
    if (!validateForm()) {
      return;
    }

    const patientData = {
      name: formData.name.trim(),
      age: Number(formData.age),
      gender: formData.gender as Patient["gender"],
      department: formData.department,
      status: formData.status as Patient["status"],
    };

    try {
      if (editingPatient) {
        // Update the selected patient.
        await dispatch(
          updatePatient({
            id: editingPatient.id,
            patientData,
          })
        ).unwrap();
      } else {
        // Create a new patient.
        await dispatch(createPatient(patientData)).unwrap();
      }

      setOpenDialog(false);
      setEditingPatient(null);

      // Reset form values and validation errors.
      setFormData({
        name: "",
        age: "",
        gender: "",
        department: "",
        status: "Active",
      });

      setFormErrors({
        name: "",
        age: "",
        gender: "",
        department: "",
      });

      // Refresh the current patient list.
      dispatch(
        fetchPatients({
          search: search.trim() || undefined,
          department: department || undefined,
          status: status || undefined,
          page,
          limit: 10,
        })
      );

      setNotification({
        open: true,
        message: editingPatient
          ? "Patient updated successfully."
          : "Patient added successfully.",
        severity: "success",
      });
    } catch (error) {
      setNotification({
        open: true,
        message:
          typeof error === "string"
            ? error
            : editingPatient
              ? "Unable to update patient. Please try again."
              : "Unable to create patient. Please try again.",
        severity: "error",
      });
    }
  };

  // Closes the notification while preserving its existing content.
  const handleCloseNotification = (
    _event: React.SyntheticEvent | Event,
    reason?: string
  ): void => {
    // Ignore click-away events so notifications aren't dismissed accidentally.
    if (reason === "clickaway") {
      return;
    }

    setNotification((previous) => ({
      ...previous,
      open: false,
    }));
  };
  // Closes the notification when the user clicks the Alert close icon.
  const closeNotification = (): void => {
    setNotification((previous) => ({
      ...previous,
      open: false,
    }));
  };
  return (
    <Box>
      <Box
        sx={{
          mb: 4,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 2,
        }}
      >
        <Box>
          <Typography
            variant="h4"
            sx={{ color: "#134e4a", fontWeight: 700 }}
          >
            Patient Management
          </Typography>

          <Typography color="text.secondary" sx={{ mt: 1 }}>
            Manage, search and monitor patient records.
          </Typography>
        </Box>

        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => {
            setEditingPatient(null);
            setFormData({
              name: "",
              age: "",
              gender: "",
              department: "",
              status: "Active",
            });
            setFormErrors({
              name: "",
              age: "",
              gender: "",
              department: "",
            });
            setOpenDialog(true);
          }}
        >
          Add Patient
        </Button>
      </Box>
      <PatientFormDialog
        open={openDialog}
        onClose={() => {
          setOpenDialog(false);
          setEditingPatient(null);
        }}
        formData={formData}
        formErrors={formErrors}
        onFieldChange={handleFieldChange}
        onFieldBlur={handleFieldBlur}
        onSubmit={handleSubmit}
        title={editingPatient ? "Edit Patient" : "Add New Patient"}
        submitLabel={editingPatient ? "Update Patient" : "Save Patient"}
      />
      <ConfirmDialog
        open={Boolean(deletingPatient)}
        title="Delete Patient"
        message={`Are you sure you want to delete ${deletingPatient?.name ?? "this patient"}? This action cannot be undone.`}
        confirmLabel="Delete Patient"
        confirmColor="error"
        loading={isDeleting}
        onConfirm={handleDeletePatient}
        onCancel={() => setDeletingPatient(null)}
      />
      <Paper
        elevation={0}
        sx={{
          p: 3,
          mb: 3,
          border: "1px solid #e2e8f0",
          borderRadius: 3,
        }}
      >
        <Grid container spacing={2}>
          <Grid size={{ xs: 12, md: 6 }}>
            <TextField
              fullWidth
              size="small"
              placeholder="Search patients by name..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon color="action" />
                    </InputAdornment>
                  ),
                },
              }}
            />
          </Grid>

          <Grid size={{ xs: 12, md: 3 }}>
            <TextField
              select
              fullWidth
              size="small"
              label="Department"
              value={department}
              onChange={(event) => setDepartment(event.target.value)}
            >
              <MenuItem value="">All Departments</MenuItem>
              <MenuItem value="Cardiology">Cardiology</MenuItem>
              <MenuItem value="Neurology">Neurology</MenuItem>
              <MenuItem value="Orthopedics">Orthopedics</MenuItem>
            </TextField>
          </Grid>

          <Grid size={{ xs: 12, md: 3 }}>
            <TextField
              select
              fullWidth
              size="small"
              label="Status"
              value={status}
              onChange={(event) => setStatus(event.target.value)}
            >
              <MenuItem value="">All Statuses</MenuItem>
              <MenuItem value="Active">Active</MenuItem>
              <MenuItem value="Inactive">Inactive</MenuItem>
            </TextField>
          </Grid>
        </Grid>
      </Paper>
      <Paper
        elevation={0}
        sx={{
          border: "1px solid #e2e8f0",
          borderRadius: 3,
          overflow: "hidden",
        }}
      >
        <Box sx={{ p: 3 }}>
          <Typography variant="h6" sx={{ color: "#134e4a" }}>
            Patient Records
          </Typography>

          <Typography variant="body2" color="text.secondary">
            Total patients: {total}
          </Typography>
        </Box>

        {loading && (
          <Typography sx={{ p: 3 }}>Loading patients...</Typography>
        )}

        {error && (
          <Typography color="error" sx={{ p: 3 }}>
            {error}
          </Typography>
        )}

        {!loading && !error && (
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>ID</TableCell>
                  <TableCell>Name</TableCell>
                  <TableCell>Age</TableCell>
                  <TableCell>Gender</TableCell>
                  <TableCell>Department</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell align="right">Actions</TableCell>
                </TableRow>
              </TableHead>

              <TableBody>
                {patients.map((patient) => (
                  <TableRow key={patient.id} hover>
                    <TableCell>{patient.id}</TableCell>
                    <TableCell>{patient.name}</TableCell>
                    <TableCell>{patient.age}</TableCell>
                    <TableCell>{patient.gender}</TableCell>
                    <TableCell>{patient.department}</TableCell>
                    <TableCell>
                      <Chip
                        label={patient.status}
                        color={patient.status === "Active" ? "success" : "default"}
                        size="small"
                      />
                    </TableCell>
                    <TableCell align="right">
                      <Box sx={{ display: "flex", justifyContent: "flex-end", gap: 1 }}>
                        <Tooltip title="Edit patient">
                          <IconButton
                            color="primary"
                            size="small"
                            aria-label={`Edit ${patient.name}`}
                            onClick={() => handleEditPatient(patient)}
                          >
                            <EditOutlinedIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>

                        <Tooltip title="Delete patient">
                          <IconButton
                            color="error"
                            size="small"
                            aria-label={`Delete ${patient.name}`}
                            onClick={() => setDeletingPatient(patient)}
                          >
                            <DeleteIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      </Box>
                    </TableCell>
                  </TableRow>
                ))}

                {patients.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={7} align="center">
                      No patients found.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Paper>
      {!loading && !error && totalPages > 0 && (
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            mt: 3,
            flexWrap: "wrap",
            gap: 2,
          }}
        >
          <Typography variant="body2" color="text.secondary">
            Page {page} of {totalPages}
          </Typography>

          <Pagination
            count={totalPages}
            page={page}
            onChange={(_, newPage) => handlePageChange(newPage)}
            color="primary"
            shape="rounded"
          />
        </Box>
      )}
      {/* Displays feedback after patient operations. */}
      <Snackbar
        open={notification.open}
        autoHideDuration={4000}
        onClose={handleCloseNotification}
        anchorOrigin={{
          vertical: "top",
          horizontal: "right",
        }}
      >
        <Alert
          onClose={closeNotification}
          severity={notification.severity}
          variant="filled"
          sx={{ width: "100%" }}
        >
          {notification.message}
        </Alert>
      </Snackbar>
    </Box>

  );
}

export default Patients;
