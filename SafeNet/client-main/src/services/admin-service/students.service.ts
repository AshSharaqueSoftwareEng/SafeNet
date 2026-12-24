import api from "@/lib/api";
import { ApiResponse } from "@/types";
import { isAxiosError } from "axios";

type AdminStudentsFailure = { error: true; message: string };

function adminStudentsRequestError(err: unknown): AdminStudentsFailure {
  if (isAxiosError(err)) {
    const body = err.response?.data as { message?: unknown } | undefined;
    const raw = body?.message ?? err.message ?? "An unexpected error occurred";
    const message = typeof raw === "string" ? raw : String(raw);
    return { error: true, message };
  }
  return { error: true, message: "An unexpected error occurred" };
}

export type AdminStudentListItem = {
  user_id: number;
  firstName: string;
  lastName: string;
  email: string;
  username: string;
  role: "student" | "organization" | "admin";
  organizationId: string | null;
  organizationName: string | null;
  batchId: string | null;
};

export type OrgStudentListItem = {
  user_id: number;
  firstName: string;
  lastName: string;
  email: string;
  username: string;
  batchId: string | null;
  batchName: string | null;
};

export type AdminStudentDetail = AdminStudentListItem & {
  batchName: string | null;
};

export const AdminStudentsService = {
  getAllStudents: async (search?: string) => {
    try {
      const response = await api.get<ApiResponse<AdminStudentListItem[]>>(
        "/admin/students",
        {
          params: search?.trim() ? { search: search.trim() } : undefined,
        },
      );
      return response.data;
    } catch (err) {
      return adminStudentsRequestError(err);
    }
  },

  getStudentsByOrganization: async (orgId: string, search?: string) => {
    try {
      const response = await api.get<ApiResponse<OrgStudentListItem[]>>(
        `/admin/organizations/${orgId}/students`,
        {
          params: search?.trim() ? { search: search.trim() } : undefined,
        },
      );
      return response.data;
    } catch (err) {
      return adminStudentsRequestError(err);
    }
  },

  getStudentById: async (userId: number) => {
    try {
      const response = await api.get<ApiResponse<AdminStudentDetail>>(
        `/admin/students/${userId}`,
      );
      return response.data;
    } catch (err) {
      return adminStudentsRequestError(err);
    }
  },
};
