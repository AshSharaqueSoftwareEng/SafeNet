import { BASE_BACKEND_URL } from "@/common/stats";
import { ApiResponse, Quiz } from "../types";

const BASE = `${BASE_BACKEND_URL}/api/quiz`;

export const quizService = {
  getAll: async (params?: {
    organizationId?: string;
    difficulty?: string;
    category?: string;
    page?: number;
    limit?: number;
  }): Promise<ApiResponse<Quiz[]>> => {
    const query = new URLSearchParams(
      Object.fromEntries(
        Object.entries(params || {})
          .filter(([, v]) => v !== undefined && v !== "")
          .map(([k, v]) => [k, String(v)])
      )
    ).toString();
    const res = await fetch(`${BASE}${query ? `?${query}` : ""}`);
    if (!res.ok) throw new Error("Failed to fetch quizzes");
    return res.json();
  },

  getById: async (id: string): Promise<ApiResponse<Quiz>> => {
    const res = await fetch(`${BASE}/${id}`);
    if (!res.ok) throw new Error("Failed to fetch quiz");
    return res.json();
  },

  getMostAttempted: async (limit = 5): Promise<ApiResponse<Quiz[]>> => {
    const res = await fetch(`${BASE}/most-attempted?limit=${limit}`);
    if (!res.ok) throw new Error("Failed to fetch most attempted quizzes");
    return res.json();
  },

  create: async (
    organizationId: string,
    data: { question: string; options: string[]; correctAnswer: number; category: string; difficulty: string }
  ): Promise<ApiResponse<Quiz>> => {
    const res = await fetch(`${BASE}/organizations/${organizationId}/quizzes`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error("Failed to create quiz");
    return res.json();
  },

  createPublic: async (data: {
    question: string;
    options: string[];
    correctAnswer: number;
    category: string;
    difficulty: string;
    organizationId?: string | null;
  }): Promise<ApiResponse<Quiz>> => {
    const res = await fetch(`${BASE}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error("Failed to create quiz");
    return res.json();
  },

  // Create a quiz with multiple questions
  createWithQuestions: async (data: {
    title: string;
    description?: string;
    category: string;
    organizationId?: string | null;
    questions: Array<{
      question: string;
      options: string[];
      correctAnswer: number;
      difficulty: string;
      order: number;
    }>;
  }): Promise<ApiResponse<Quiz>> => {
    const res = await fetch(`${BASE}/with-questions`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error("Failed to create quiz");
    return res.json();
  },

  delete: async (id: string): Promise<ApiResponse<null>> => {
    const res = await fetch(`${BASE}/${id}`, { method: "DELETE" });
    if (!res.ok) throw new Error("Failed to delete quiz");
    return res.json();
  },
};
