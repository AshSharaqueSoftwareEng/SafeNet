import axios from "axios";

const api = axios.create({
    baseURL: `${process.env.NEXT_PUBLIC_API_URL}/api`,
    headers: {
        "Content-Type": "application/json",
    },
    timeout: 20000,
    withCredentials: true,
});

// Global error interceptor — logs and re-throws
api.interceptors.response.use(
    (response) => response,
    (error) => {
        const status = error.response?.status;
        // Auth failures are handled in UI (AdminStateCard, redirects); avoid noisy server logs.
        if (status !== 401 && status !== 403) {
            const message =
                error.response?.data?.message ||
                error.message ||
                "An unexpected error occurred";
            console.error("[API Error]", message);
        }
        return Promise.reject(error);
    }
);

export default api;
