import api from "@/lib/api";
import { ApiResponse } from "@/types";
import { isAxiosError } from "axios";

type AdminSupervisorsFailure = { error: true; message: string };

function adminSupervisorsRequestError(err: unknown): AdminSupervisorsFailure {
  if (isAxiosError(err)) {
    const body = err.response?.data as { message?: unknown } | undefined;
    const raw = body?.message ?? err.message ?? "An unexpected error occurred";
    const message = typeof raw === "string" ? raw : String(raw);
    return { error: true, message };
  }
  return { error: true, message: "An unexpected error occurred" };
}

export type SupervisorStatus = "invited" | "active" | "inactive";

export type OrgSupervisorListItem = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string | null;
  status: SupervisorStatus;
  assignedBatches: { id: string; name: string; assignedAt: string }[];
  createdAt: string;
  lastLoginAt: string | null;
};

export const AdminSupervisorsService = {
  getSupervisorsByOrganization: async (orgId: string, search?: string) => {
    try {
      const response = await api.get<ApiResponse<OrgSupervisorListItem[]>>(
        `/admin/organizations/${orgId}/supervisors`,
        {
          params: search?.trim() ? { search: search.trim() } : undefined,
        },
      );
      return response.data;
    } catch (err) {
      return adminSupervisorsRequestError(err);
    }
  },
};
