import api from "@/lib/api";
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

export type SubscriptionPlan = {
  id: string;
  name: "free" | "pro";
  displayName: string;
  price: number;
  stripePriceId: string | null;
  hasAnalytics: boolean;
  hasReports: boolean;
  createdAt: string | null;
};

export type UpdateSubscriptionPlanRequest = {
  displayName?: string;
  price?: number;
};

export const AdminSubscriptionPlansService = {
  getAll: async () => {
    try {
      const response = await api.get<{ success: boolean; data: SubscriptionPlan[] }>(
        "/admin/subscription-plans",
      );
      return response.data;
    } catch (err) {
      return requestError(err);
    }
  },

  update: async (id: string, body: UpdateSubscriptionPlanRequest) => {
    try {
      const response = await api.patch<{ success: boolean; data: SubscriptionPlan }>(
        `/admin/subscription-plans/${id}`,
        body,
      );
      return response.data;
    } catch (err) {
      return requestError(err);
    }
  },
};
