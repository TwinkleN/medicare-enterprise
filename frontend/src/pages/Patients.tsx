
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
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Alert,
  Snackbar,
} from "@mui/material";

import AddIcon from "@mui/icons-material/Add";
import SearchIcon from "@mui/icons-material/Search";

import { useAppDispatch, useAppSelector } from "../app/hooks";
import { createPatient, fetchPatients } from "../features/patients/patientSlice";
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

function Patients() {
  const dispatch = useAppDispatch();
  const [search, setSearch] = useState("");
  const [department, setDepartment] = useState("");
  const [status, setStatus] = useState("");
  const [openDialog, setOpenDialog] = useState(false);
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
  // Validates the current form values and updates field-level errors.
  const validateForm = (): boolean => {
    const errors = validatePatientForm(formData);

    setFormErrors(errors);

    return isPatientFormValid(errors);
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
  // Handles patient form validation and API submission.
  const handleSubmit = async (): Promise<void> => {
    // Validate all fields before making an API request.
    // Validation errors are displayed directly below their fields.
    if (!validateForm()) {
      return;
    }

    try {
      // Submit the validated patient data to the backend.
      await dispatch(
        createPatient({
          name: formData.name.trim(),
          age: Number(formData.age),
          gender: formData.gender as Patient["gender"],
          department: formData.department,
          status: formData.status as Patient["status"],
        })
      ).unwrap();

      // Close the dialog and reset the form after successful creation.
      setOpenDialog(false);

      // Reset the form after successful patient creation.
      setFormData({
        name: "",
        age: "",
        gender: "",
        department: "",
        status: "Active",
      });

      // Clear any previous validation errors.
      setFormErrors({
        name: "",
        age: "",
        gender: "",
        department: "",
      });

      // Refresh the patient records.
      dispatch(fetchPatients());

      // Show success notification only after successful creation.
      setNotification({
        open: true,
        message: "Patient added successfully.",
        severity: "success",
      });
    } catch (error) {
      // API failures are reported through the Snackbar.
      setNotification({
        open: true,
        message:
          typeof error === "string"
            ? error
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
          onClick={() => setOpenDialog(true)}
        >
          Add Patient
        </Button>
      </Box>
      <Dialog
        open={openDialog}
        onClose={() => setOpenDialog(false)}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle>Add New Patient</DialogTitle>

        <DialogContent>
          <Box sx={{ display: "flex", flexDirection: "column", gap: 2, mt: 1 }}>
            {/* Patient name field with inline validation. */}
            <TextField
              label="Patient Name"
              fullWidth
              required
              value={formData.name}
              error={Boolean(formErrors.name)}
              helperText={formErrors.name}
              onChange={(event) => {
                const value = event.target.value;

                setFormData((previous) => ({
                  ...previous,
                  name: value,
                }));

                // Clear the name error once the field becomes valid.
                setFormErrors((previous) => ({
                  ...previous,
                  name: value.trim().length >= 2 ? "" : previous.name,
                }));
              }}
            />

            {/* Patient age field with inline validation. */}
            <TextField
              label="Age"
              type="number"
              fullWidth
              required
              value={formData.age}
              error={Boolean(formErrors.age)}
              helperText={formErrors.age}
              slotProps={{
                htmlInput: {
                  min: 1,
                  max: 120,
                  step: 1,
                },
              }}
              onChange={(event) => {
                const value = event.target.value;

                setFormData((previous) => ({
                  ...previous,
                  age: value,
                }));

                // Clear the age error once the entered value is valid.
                const age = Number(value);
                const isValid =
                  value.trim() !== "" &&
                  Number.isInteger(age) &&
                  age >= 1 &&
                  age <= 120;

                setFormErrors((previous) => ({
                  ...previous,
                  age: isValid ? "" : previous.age,
                }));
              }}
            />
            {/* Gender selection with field-level validation. */}
            <TextField
              select
              label="Gender"
              fullWidth
              required
              value={formData.gender}
              error={Boolean(formErrors.gender)}
              helperText={formErrors.gender}
              onBlur={() => validateField("gender", formData.gender)}
              onChange={(event) => {
                const value = event.target.value;

                setFormData((previous) => ({ ...previous, gender: value }));
                validateField("gender", value);
              }}
            >
              <MenuItem value="" disabled>
                Select Gender
              </MenuItem>
              <MenuItem value="Male">Male</MenuItem>
              <MenuItem value="Female">Female</MenuItem>
              <MenuItem value="Other">Other</MenuItem>
            </TextField>

            {/* Department selection with field-level validation. */}
            <TextField
              select
              label="Department"
              fullWidth
              required
              value={formData.department}
              error={Boolean(formErrors.department)}
              helperText={formErrors.department}
              onBlur={() => validateField("department", formData.department)}
              onChange={(event) => {
                const value = event.target.value;

                setFormData((previous) => ({
                  ...previous,
                  department: value,
                }));

                validateField("department", value);
              }}
            >
              <MenuItem value="" disabled>
                Select Department
              </MenuItem>
              <MenuItem value="Cardiology">Cardiology</MenuItem>
              <MenuItem value="Neurology">Neurology</MenuItem>
              <MenuItem value="Orthopedics">Orthopedics</MenuItem>
            </TextField>
          </Box>
        </DialogContent>

        <DialogActions sx={{ p: 3 }}>
          <Button onClick={() => setOpenDialog(false)} color="inherit">
            Cancel
          </Button>

          <Button variant="contained" onClick={handleSubmit}>
            Save Patient
          </Button>
        </DialogActions>
      </Dialog>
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
                  </TableRow>
                ))}

                {patients.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={6} align="center">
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
