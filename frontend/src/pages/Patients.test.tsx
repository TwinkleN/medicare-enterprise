import { describe, expect, it, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { configureStore } from "@reduxjs/toolkit";
import { Provider } from "react-redux";

import Patients from "./Patients";
import patientReducer from "../features/patients/patientSlice";
import apiClient from "../services/apiClient";

import type { Patient, PatientResponse } from "../types/patient";
import userEvent from "@testing-library/user-event";

vi.mock("../services/apiClient", () => ({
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

const renderPatients = () => {
    const store = configureStore({
        reducer: {
            patients: patientReducer,
        },
    });

    return render(
        <Provider store={store}>
            <Patients />
        </Provider>,
    );
};

describe("Patients page", () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it("updates a patient when the Edit Patient form is submitted", async () => {
        const user = userEvent.setup();

        vi.mocked(apiClient.get).mockResolvedValue({
            data: mockResponse,
        } as never);

        vi.mocked(apiClient.put).mockResolvedValue({
            data: {
                success: true,
                data: {
                    ...mockPatient,
                    name: "John Updated",
                    age: 36,
                },
            },
        } as never);

        renderPatients();

        await screen.findByText("Twinkle Suthar");

        await user.click(
            screen.getByRole("button", { name: "Edit Twinkle Suthar" }),
        );

        const nameInput = screen.getByRole("textbox", {
            name: /patient name/i,
        });

        await user.clear(nameInput);
        await user.type(nameInput, "John Updated");

        const ageInput = screen.getByRole("spinbutton", {
            name: "Age",
        });

        await user.clear(ageInput);
        await user.type(ageInput, "36");

        await user.click(
            screen.getByRole("button", { name: "Update Patient" }),
        );

        await vi.waitFor(() => {
            expect(apiClient.put).toHaveBeenCalledWith("/patients/1", {
                name: "John Updated",
                age: 36,
                gender: "Male",
                department: "Cardiology",
                status: "Active",
            });
        });

        expect(
            await screen.findByText("Patient updated successfully."),
        ).toBeInTheDocument();
    });
    it("creates a patient when the Add Patient form is submitted", async () => {
        const user = userEvent.setup();

        vi.mocked(apiClient.get).mockResolvedValue({
            data: mockResponse,
        } as never);

        vi.mocked(apiClient.post).mockResolvedValue({
            data: {
                success: true,
                data: { ...mockPatient, id: 2, name: "Twinkle Neel" },
            },
        } as never);

        renderPatients();

        await user.click(
            await screen.findByRole("button", { name: /add patient/i }),
        );

        await user.type(
            screen.getByRole("textbox", { name: /patient name/i }),
            "Twinkle Neel",
        );

        await user.type(
            screen.getByRole("spinbutton", { name: "Age" }),
            "28",
        );
        // Select the required gender and department.
        await user.click(screen.getByRole("combobox", { name: /gender/i }));
        await user.click(screen.getByRole("option", { name: "Female" }));

        await user.click(screen.getByRole("combobox", { name: /department/i }));
        await user.click(screen.getByRole("option", { name: "Cardiology" }));

        await user.click(screen.getByRole("button", { name: "Save Patient" }));

        await vi.waitFor(() => {
            expect(apiClient.post).toHaveBeenCalledWith("/patients", {
                name: "Twinkle Neel",
                age: 28,
                gender: "Female",
                department: "Cardiology",
                status: "Active",
            });
        });

        expect(
            await screen.findByText("Patient added successfully."),
        ).toBeInTheDocument();
    });
    it("deletes a patient after confirmation", async () => {
        const user = userEvent.setup();

        vi.mocked(apiClient.get).mockResolvedValue({
            data: mockResponse,
        } as never);

        vi.mocked(apiClient.delete).mockResolvedValue({} as never);

        renderPatients();

        await screen.findByText("Twinkle Suthar");

        await user.click(
            screen.getByRole("button", { name: "Delete Twinkle Suthar" }),
        );

        await user.click(
            screen.getByRole("button", { name: "Delete Patient" }),
        );

        await vi.waitFor(() => {
            expect(apiClient.delete).toHaveBeenCalledWith("/patients/1");
        });

        expect(
            await screen.findByText("Patient deleted successfully."),
        ).toBeInTheDocument();
    });

    it("opens the delete confirmation dialog without immediately deleting", async () => {
        const user = userEvent.setup();

        vi.mocked(apiClient.get).mockResolvedValue({
            data: mockResponse,
        } as never);

        renderPatients();

        await screen.findByText("Twinkle Suthar");

        await user.click(
            screen.getByRole("button", { name: "Delete Twinkle Suthar" }),
        );

        expect(
            screen.getByRole("heading", { name: "Delete Patient" }),
        ).toBeInTheDocument();

        expect(
            screen.getByText(/Are you sure you want to delete Twinkle Suthar/),
        ).toBeInTheDocument();

        expect(apiClient.delete).not.toHaveBeenCalled();
    });

    it("opens the Edit Patient dialog with the selected patient's details", async () => {
        const user = userEvent.setup();

        vi.mocked(apiClient.get).mockResolvedValue({
            data: mockResponse,
        } as never);

        renderPatients();

        await screen.findByText("Twinkle Suthar");

        await user.click(
            screen.getByRole("button", { name: "Edit Twinkle Suthar" }),
        );

        expect(
            screen.getByRole("heading", { name: "Edit Patient" }),
        ).toBeInTheDocument();

        expect(screen.getByRole("textbox", { name: /patient name/i }))
            .toHaveValue("Twinkle Suthar");

        expect(screen.getByRole("button", { name: "Update Patient" }))
            .toBeInTheDocument();
    });
    it("searches patients using the entered name", async () => {
        const user = userEvent.setup();

        vi.mocked(apiClient.get).mockResolvedValue({
            data: mockResponse,
        } as never);

        renderPatients();

        const searchInput = screen.getByPlaceholderText(
            "Search patients by name...",
        );

        await user.type(searchInput, "John");

        expect(searchInput).toHaveValue("John");

        expect(
            await screen.findByText("Twinkle Suthar"),
        ).toBeInTheDocument();

        // Wait for the debounced search request.
        await vi.waitFor(() => {
            expect(apiClient.get).toHaveBeenLastCalledWith("/patients", {
                params: {
                    search: "John",
                    department: undefined,
                    status: undefined,
                    page: 1,
                    limit: 10,
                },
            });
        });
    });
    it("opens the Add Patient dialog with empty form fields", async () => {
        const user = userEvent.setup();

        vi.mocked(apiClient.get).mockResolvedValue({
            data: mockResponse,
        } as never);

        renderPatients();

        await user.click(
            await screen.findByRole("button", { name: /add patient/i }),
        );

        expect(
            screen.getByRole("heading", { name: "Add New Patient" }),
        ).toBeInTheDocument();

        expect(screen.getByRole("button", { name: "Save Patient" }))
            .toBeInTheDocument();

        expect(screen.getByRole("textbox", { name: /patient name/i }))
            .toHaveValue("");
    });
    it("fetches and displays patient records", async () => {
        vi.mocked(apiClient.get).mockResolvedValue({
            data: mockResponse,
        } as never);

        renderPatients();

        expect(
            await screen.findByText("Twinkle Suthar"),
        ).toBeInTheDocument();

        expect(screen.getByText("Cardiology")).toBeInTheDocument();
        expect(screen.getByText("Total patients: 1")).toBeInTheDocument();

        expect(apiClient.get).toHaveBeenCalledWith("/patients", {
            params: {
                search: undefined,
                department: undefined,
                status: undefined,
                page: 1,
                limit: 10,
            },
        });
    });
});