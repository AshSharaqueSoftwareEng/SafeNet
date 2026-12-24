import { BASE_BACKEND_URL } from "@/common/stats";
import { ApiResponse, Organization } from "../types";

const BASE = `${BASE_BACKEND_URL}/api/organization`;

export const organizationService = {
  getAll: async (params?: {
    status?: string;
    search?: string;
    sortBy?: string;
  }): Promise<ApiResponse<Organization[]>> => {
    const query = new URLSearchParams(
      Object.fromEntries(
        Object.entries(params || {}).filter(([, v]) => v !== undefined && v !== "")
      )
    ).toString();
    const res = await fetch(`${BASE}${query ? `?${query}` : ""}`);
    if (!res.ok) throw new Error("Failed to fetch organizations");
    return res.json();
  },

  getById: async (id: string): Promise<ApiResponse<Organization>> => {
    const res = await fetch(`${BASE}/${id}`);
    if (!res.ok) throw new Error("Failed to fetch organization");
    return res.json();
  },

  getStats: async (id: string): Promise<ApiResponse<any>> => {
    const res = await fetch(`${BASE}/${id}/stats`);
    if (!res.ok) throw new Error("Failed to fetch stats");
    return res.json();
  },

  create: async (
    data: Omit<Organization, "id" | "joinedDate">
  ): Promise<ApiResponse<Organization>> => {
    const res = await fetch(BASE, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error("Failed to create organization");
    return res.json();
  },

  update: async (
    id: string,
    data: Partial<Organization>
  ): Promise<ApiResponse<Organization>> => {
    const res = await fetch(`${BASE}/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error("Failed to update organization");
    return res.json();
  },

  delete: async (id: string): Promise<ApiResponse<null>> => {
    const res = await fetch(`${BASE}/${id}`, { method: "DELETE" });
    if (!res.ok) throw new Error("Failed to delete organization");
    return res.json();
  },
};
