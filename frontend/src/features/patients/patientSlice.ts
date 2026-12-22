
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";
import apiClient from "../../services/apiClient";
import type { Patient, PatientResponse } from "../../types/patient";

interface PatientQuery {
  search?: string;
  department?: string;
  status?: string;
  page?: number;
  limit?: number;
}

interface PatientState {
  patients: Patient[];
  loading: boolean;
  error: string | null;
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

interface UpdatePatientPayload {
  id: number;
  patientData: Omit<Patient, "id">;
}

interface ApiErrorResponse {
  message?: string;
}

/**
 * Extracts a useful error message from an API error.
 * Falls back to a safe message when the server provides none.
 */
const getErrorMessage = (error: unknown, fallback: string): string => {
  if (axios.isAxiosError<ApiErrorResponse>(error)) {
    return error.response?.data?.message ?? fallback;
  }

  return fallback;
};

const initialState: PatientState = {
  patients: [],
  loading: false,
  error: null,
  total: 0,
  page: 1,
  limit: 10,
  totalPages: 0,
};

// Fetch patients from the backend.
export const fetchPatients = createAsyncThunk<
  PatientResponse,
  PatientQuery | void,
  { rejectValue: string }
>("patients/fetchPatients", async (params, { rejectWithValue }) => {
  try {
    const response = await apiClient.get<PatientResponse>(
      "/patients",
      { params }
    );

    return response.data;
  } catch (error: unknown) {
    return rejectWithValue(
      getErrorMessage(error, "Failed to fetch patients.")
    );
  }
});

// Create a new patient.
export const createPatient = createAsyncThunk<
  Patient,
  Omit<Patient, "id">,
  { rejectValue: string }
>("patients/createPatient", async (patientData, { rejectWithValue }) => {
  try {
    const response = await apiClient.post<{ data: Patient }>(
      "/patients",
      patientData
    );

    return response.data.data;
  } catch (error: unknown) {
    return rejectWithValue(
      getErrorMessage(error, "Failed to create patient.")
    );
  }
});

// Update an existing patient.
export const updatePatient = createAsyncThunk<
  Patient,
  UpdatePatientPayload,
  { rejectValue: string }
>(
  "patients/updatePatient",
  async ({ id, patientData }, { rejectWithValue }) => {
    try {
      const response = await apiClient.put<{ data: Patient }>(
        `/patients/${id}`,
        patientData
      );

      return response.data.data;
    } catch (error: unknown) {
      return rejectWithValue(
        getErrorMessage(error, "Failed to update patient.")
      );
    }
  }
);

// Delete an existing patient.
export const deletePatient = createAsyncThunk<
  number,
  number,
  { rejectValue: string }
>(
  "patients/deletePatient",
  async (id, { rejectWithValue }) => {
    try {
      await apiClient.delete(`/patients/${id}`);
      return id;
    } catch (error: unknown) {
      return rejectWithValue(
        getErrorMessage(error, "Failed to delete patient.")
      );
    }
  }
);

const patientSlice = createSlice({
  name: "patients",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchPatients.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchPatients.fulfilled, (state, action) => {
        state.loading = false;
        state.patients = action.payload.data;
        state.total = action.payload.total;
        state.page = action.payload.page;
        state.limit = action.payload.limit;
        state.totalPages = action.payload.totalPages;
      })
      .addCase(fetchPatients.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? "Something went wrong.";
      });
  },
});

export default patientSlice.reducer;
