import { beforeEach, describe, expect, it, vi } from "vitest";
import { configureStore } from "@reduxjs/toolkit";

import apiClient from "../../services/apiClient";
import patientReducer, {
  fetchPatients,
  createPatient,
  updatePatient,
  deletePatient,
} from "./patientSlice";

import type { Patient, PatientResponse } from "../../types/patient";

vi.mock("../../services/apiClient", () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
    delete: vi.fn(),
  },
}));

const mockPatient: Patient = {
  id: 1,
  name: "Twinkle Suthar",
  age: 35,
  gender: "Male",
  department: "Cardiology",
  status: "Active",
};

const mockResponse: PatientResponse = {
  success: true,
  data: [mockPatient],
  total: 1,
  page: 1,
  limit: 10,
  totalPages: 1,
};

const createTestStore = () =>
  configureStore({
    reducer: {
      patients: patientReducer,
    },
  });

describe("patientSlice async thunks", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("fetches patients successfully and updates Redux state", async () => {
    vi.mocked(apiClient.get).mockResolvedValue({
      data: mockResponse,
    });

    const store = createTestStore();

    await store.dispatch(fetchPatients({ page: 1, limit: 10 }));

    expect(apiClient.get).toHaveBeenCalledWith("/patients", {
      params: { page: 1, limit: 10 },
    });

    expect(store.getState().patients.patients).toEqual([mockPatient]);
    expect(store.getState().patients.total).toBe(1);
    expect(store.getState().patients.loading).toBe(false);
  });

  it("sets loading while fetching patients", () => {
    const store = createTestStore();

    store.dispatch({ type: fetchPatients.pending.type });

    expect(store.getState().patients.loading).toBe(true);
    expect(store.getState().patients.error).toBeNull();
  });

  it("handles fetch failures", async () => {
    vi.mocked(apiClient.get).mockRejectedValue(
      new Error("Network failure"),
    );

    const store = createTestStore();

    await store.dispatch(fetchPatients());

    expect(store.getState().patients.loading).toBe(false);
    expect(store.getState().patients.error).toBe(
      "Failed to fetch patients.",
    );
  });

  it("creates a patient successfully", async () => {
    vi.mocked(apiClient.post).mockResolvedValue({
      data: { data: mockPatient },
    });

    const store = createTestStore();

    const result = await store.dispatch(
      createPatient({
        name: mockPatient.name,
        age: mockPatient.age,
        gender: mockPatient.gender,
        department: mockPatient.department,
        status: mockPatient.status,
      }),
    );

    expect(apiClient.post).toHaveBeenCalledWith(
      "/patients",
      expect.objectContaining({ name: "Twinkle Suthar" }),
    );

    expect(createPatient.fulfilled.match(result)).toBe(true);
    expect(result.payload).toEqual(mockPatient);
  });

  it("updates a patient successfully", async () => {
    vi.mocked(apiClient.put).mockResolvedValue({
      data: { data: mockPatient },
    });

    const result = await createTestStore().dispatch(
      updatePatient({
        id: 1,
        patientData: {
          name: mockPatient.name,
          age: mockPatient.age,
          gender: mockPatient.gender,
          department: mockPatient.department,
          status: mockPatient.status,
        },
      }),
    );

    expect(apiClient.put).toHaveBeenCalledWith(
      "/patients/1",
      expect.objectContaining({ name: "Twinkle Suthar" }),
    );

    expect(updatePatient.fulfilled.match(result)).toBe(true);
    expect(result.payload).toEqual(mockPatient);
  });

  it("deletes a patient successfully", async () => {
    vi.mocked(apiClient.delete).mockResolvedValue({});

    const result = await createTestStore().dispatch(deletePatient(1));

    expect(apiClient.delete).toHaveBeenCalledWith("/patients/1");
    expect(deletePatient.fulfilled.match(result)).toBe(true);
    expect(result.payload).toBe(1);
  });

  it("returns the server error message when an API request fails", async () => {
    vi.mocked(apiClient.post).mockRejectedValue(
      Object.assign(new Error("Request failed"), {
        isAxiosError: true,
        response: {
          data: { message: "Patient already exists." },
        },
      }),
    );

    const result = await createTestStore().dispatch(
      createPatient({
        name: mockPatient.name,
        age: mockPatient.age,
        gender: mockPatient.gender,
        department: mockPatient.department,
        status: mockPatient.status,
      }),
    );

    expect(createPatient.rejected.match(result)).toBe(true);

    if (createPatient.rejected.match(result)) {
      expect(result.payload).toBe("Patient already exists.");
    }
  });
});