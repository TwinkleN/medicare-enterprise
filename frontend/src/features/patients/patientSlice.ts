
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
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

const initialState: PatientState = {
  patients: [],
  loading: false,
  error: null,
  total: 0,
  page: 1,
  limit: 10,
  totalPages: 0,
};

// Fetch patients from backend

export const fetchPatients = createAsyncThunk<
  PatientResponse,
  PatientQuery | void,
  { rejectValue: string }
>(
  "patients/fetchPatients",
  async (params, { rejectWithValue }) => {
    try {
      const response = await apiClient.get<PatientResponse>(
        "/patients",
        { params }
      );

      return response.data;
    } catch {
      return rejectWithValue("Failed to fetch patients");
    }
  }
);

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
  } catch {
    return rejectWithValue("Failed to create patient");
  }
});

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
        state.error = action.payload ?? "Something went wrong";
      });
  },
});

export default patientSlice.reducer;
