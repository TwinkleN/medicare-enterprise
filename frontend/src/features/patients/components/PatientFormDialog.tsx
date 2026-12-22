
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Box,
  TextField,
  MenuItem,
} from "@mui/material";

import type {
  PatientFormValues,
  PatientFormErrors,
} from "../patientValidation";

/**
 * Props required by the reusable PatientFormDialog.
 *
 * The parent component owns form state, validation and submission.
 * This component is responsible for rendering the form UI.
 */
interface PatientFormDialogProps {
  open: boolean;
  onClose: () => void;

  formData: PatientFormValues;
  formErrors: PatientFormErrors;

  onFieldChange: (
    field: keyof PatientFormValues,
    value: string
  ) => void;

  onFieldBlur: (
    field: keyof PatientFormErrors
  ) => void;

  onSubmit: () => void;

  title?: string;
  submitLabel?: string;
}

/**
 * Reusable patient form dialog.
 * Supports both patient creation and patient editing.
 */
function PatientFormDialog({
  open,
  onClose,
  formData,
  formErrors,
  onFieldChange,
  onFieldBlur,
  onSubmit,
  title = "Add New Patient",
  submitLabel = "Save Patient",
}: PatientFormDialogProps) {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="sm"
    >
      <DialogTitle>{title}</DialogTitle>

      <DialogContent>
        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            gap: 2,
            mt: 1,
          }}
        >
          {/* Patient name */}
          <TextField
            label="Patient Name"
            fullWidth
            required
            value={formData.name}
            error={Boolean(formErrors.name)}
            helperText={formErrors.name}
            onBlur={() => onFieldBlur("name")}
            onChange={(event) =>
              onFieldChange("name", event.target.value)
            }
          />

          {/* Patient age */}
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
            onBlur={() => onFieldBlur("age")}
            onChange={(event) =>
              onFieldChange("age", event.target.value)
            }
          />

          {/* Gender selection */}
          <TextField
            select
            label="Gender"
            fullWidth
            required
            value={formData.gender}
            error={Boolean(formErrors.gender)}
            helperText={formErrors.gender}
            onBlur={() => onFieldBlur("gender")}
            onChange={(event) =>
              onFieldChange("gender", event.target.value)
            }
          >
            <MenuItem value="">Select Gender</MenuItem>
            <MenuItem value="Male">Male</MenuItem>
            <MenuItem value="Female">Female</MenuItem>
            <MenuItem value="Other">Other</MenuItem>
          </TextField>

          {/* Department selection */}
          <TextField
            select
            label="Department"
            fullWidth
            required
            value={formData.department}
            error={Boolean(formErrors.department)}
            helperText={formErrors.department}
            onBlur={() => onFieldBlur("department")}
            onChange={(event) =>
              onFieldChange("department", event.target.value)
            }
          >
            <MenuItem value="">Select Department</MenuItem>
            <MenuItem value="Cardiology">Cardiology</MenuItem>
            <MenuItem value="Neurology">Neurology</MenuItem>
            <MenuItem value="Orthopedics">Orthopedics</MenuItem>
          </TextField>
        </Box>
      </DialogContent>

      <DialogActions sx={{ p: 3 }}>
        <Button onClick={onClose} color="inherit">
          Cancel
        </Button>

        <Button variant="contained" onClick={onSubmit}>
          {submitLabel}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

export default PatientFormDialog;
