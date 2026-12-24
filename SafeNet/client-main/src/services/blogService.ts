import { BASE_BACKEND_URL } from "@/common/stats";
import { ApiResponse, Blog } from "../types";

const BASE = `${BASE_BACKEND_URL}/api/blog`;

export const blogService = {
  getAll: async (params?: {
    organizationId?: string;
    category?: string;
    search?: string;
    page?: number;
    limit?: number;
  }): Promise<ApiResponse<Blog[]>> => {
    const query = new URLSearchParams(
      Object.fromEntries(
        Object.entries(params || {})
          .filter(([, v]) => v !== undefined && v !== "")
          .map(([k, v]) => [k, String(v)])
      )
    ).toString();
    const res = await fetch(`${BASE}${query ? `?${query}` : ""}`);
    if (!res.ok) throw new Error("Failed to fetch blogs");
    return res.json();
  },

  // Admin: fetch any blog by id (no public check)
  getById: async (id: string): Promise<ApiResponse<Blog>> => {
    const res = await fetch(`${BASE}/${id}`);
    if (!res.ok) throw new Error("Failed to fetch blog");
    return res.json();
  },

  // Public reader: only works for blogs where isPublic === true
  // Returns 403 if the blog exists but is not public
  getPublicById: async (id: string): Promise<ApiResponse<Blog>> => {
    const res = await fetch(`${BASE}/public/${id}`);
    if (res.status === 403) throw new Error("This blog is not publicly accessible.");
    if (!res.ok) throw new Error("Failed to fetch blog");
    return res.json();
  },

  getMostRead: async (limit = 5): Promise<ApiResponse<Blog[]>> => {
    const res = await fetch(`${BASE}/most-read?limit=${limit}`);
    if (!res.ok) throw new Error("Failed to fetch most read blogs");
    return res.json();
  },

  // Create blog linked to a specific org
  create: async (
    organizationId: string,
    data: { title: string; content: string; excerpt: string; category: string; author: string; image?: string; isPublic?: boolean }
  ): Promise<ApiResponse<Blog>> => {
    const res = await fetch(`${BASE}/organizations/${organizationId}/blogs`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error("Failed to create blog");
    return res.json();
  },

  // Create public or org blog — organizationId optional
  createPublic: async (data: {
    title: string; content: string; excerpt: string;
    category: string; author: string; image?: string;
    isPublic: boolean;
    organizationId?: string | null;
  }): Promise<ApiResponse<Blog>> => {
    const res = await fetch(`${BASE}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error("Failed to create blog");
    return res.json();
  },

  delete: async (id: string): Promise<ApiResponse<null>> => {
    const res = await fetch(`${BASE}/${id}`, { method: "DELETE" });
    if (!res.ok) throw new Error("Failed to delete blog");
    return res.json();
  },
};