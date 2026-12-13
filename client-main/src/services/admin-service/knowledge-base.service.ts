import api from "@/lib/api";
import { ApiResponse, KnowledgeBase } from "@/types";
import { isAxiosError } from "axios";

type Failure = { error: true; message: string };

function requestError(err: unknown): Failure {
  if (isAxiosError(err)) {
    const body = err.response?.data as { message?: unknown } | undefined;
    const raw = body?.message ?? err.message ?? "An unexpected error occurred";
    return { error: true, message: typeof raw === "string" ? raw : String(raw) };
  }
  return { error: true, message: "An unexpected error occurred" };
}

export type CreateKnowledgeBaseRequest = {
  title: string;
  content: string;
  category: string;
  tags?: string[];
};

export type UpdateKnowledgeBaseRequest = Partial<CreateKnowledgeBaseRequest>;

export const AdminKnowledgeBaseService = {
  getAll: async (filters?: { category?: string; search?: string }) => {
    try {
      const query = new URLSearchParams();
      if (filters?.category) query.set("category", filters.category);
      if (filters?.search) query.set("search", filters.search);
      const qs = query.toString();
      const url = `/admin/knowledge-base${qs ? `?${qs}` : ""}`;
      const response = await api.get<ApiResponse<KnowledgeBase[]>>(url);
      return response.data;
    } catch (err) {
      return requestError(err);
    }
  },

  getById: async (id: string) => {
    try {
      const response = await api.get<ApiResponse<KnowledgeBase>>(
        `/admin/knowledge-base/${id}`,
      );
      return response.data;
    } catch (err) {
      return requestError(err);
    }
  },

  create: async (body: CreateKnowledgeBaseRequest) => {
    try {
      const response = await api.post<ApiResponse<KnowledgeBase>>(
        "/admin/knowledge-base",
        body,
      );
      return response.data;
    } catch (err) {
      return requestError(err);
    }
  },

  update: async (id: string, body: UpdateKnowledgeBaseRequest) => {
    try {
      const response = await api.patch<ApiResponse<KnowledgeBase>>(
        `/admin/knowledge-base/${id}`,
        body,
      );
      return response.data;
    } catch (err) {
      return requestError(err);
    }
  },

  delete: async (id: string) => {
    try {
      await api.delete(`/admin/knowledge-base/${id}`);
      return { success: true as const };
    } catch (err) {
      return requestError(err);
    }
  },
};
