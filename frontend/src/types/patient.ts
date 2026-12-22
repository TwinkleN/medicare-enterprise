
export interface Patient {
  id: number;
  name: string;
  age: number;
  gender: "Male" | "Female" | "Other";
  department: string;
  status: "Active" | "Inactive";
}

export interface PatientResponse {
  success: boolean;
  data: Patient[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}
