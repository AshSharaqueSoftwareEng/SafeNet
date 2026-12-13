import api from "@/lib/api"
import { ApiResponse } from "@/types";
import { isAxiosError } from "axios";

type AdminOrganizationFailure = { error: true; message: string };

function adminRequestError(err: unknown): AdminOrganizationFailure {
    if (isAxiosError(err)) {
        const body = err.response?.data as { message?: unknown } | undefined;
        const raw = body?.message ?? err.message ?? "An unexpected error occurred";
        const message = typeof raw === "string" ? raw : String(raw);
        return { error: true, message };
    }
    return { error: true, message: "An unexpected error occurred" };
}


interface OrganizationType {
    // name: string;
    // id: string;
    // details: string;
    // phone: string;
    // email: string;
    // status: string;

    id: string;
    username: string;
    email: string;
    organizationName: string;
    organizationType: string;
    website: string | null;
    contactNumber: string;
    name: string;
    theme: string;
    phone: string;
    foundedDate: string;
    joinedDate: string;
    status: "Active" | "Inactive";
    details: string;
    coreFocus1: string;
    coreFocus2: string;
    coreFocus3: string;
}

export const AdminOrganizationService = {
    getAllOrganizations: async (search?: string) => {
        try {
            const response = await api.get<ApiResponse<OrganizationType[]>>("/admin/organizations", {
                params: search?.trim() ? { search: search.trim() } : undefined,
            })
            return response.data
        } catch (err) {
            return adminRequestError(err)
        }
    },
    getOrganizationById: async (id: string) => {
        try {
            const response = await api.get<ApiResponse<OrganizationType>>(`/admin/organizations/${id}`)
            return response.data
        } catch (err) {
            return adminRequestError(err)
        }
    }
}