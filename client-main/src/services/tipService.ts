import { BASE_BACKEND_URL } from "@/common/stats";

export type Tip = {
  id: string;
  message: string;
  category: string;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
};

type ApiResponse<T> = { success: boolean; data: T; count?: number; message?: string; error?: string };

const BASE = `${BASE_BACKEND_URL}/api/tips`;

export const tipService = {
  getAll: async (): Promise<ApiResponse<Tip[]>> => {
    const res = await fetch(BASE);
    if (!res.ok) throw new Error('Failed to fetch tips');
    return res.json();
  },

  create: async (data: { message: string; category: string; isActive: boolean }): Promise<ApiResponse<Tip>> => {
    const res = await fetch(BASE, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error('Failed to create tip');
    return res.json();
  },

  update: async (id: string, data: Partial<{ message: string; category: string; isActive: boolean }>): Promise<ApiResponse<Tip>> => {
    const res = await fetch(`${BASE}/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error('Failed to update tip');
    return res.json();
  },

  delete: async (id: string): Promise<ApiResponse<null>> => {
    const res = await fetch(`${BASE}/${id}`, { method: 'DELETE' });
    if (!res.ok) throw new Error('Failed to delete tip');
    return res.json();
  },
};