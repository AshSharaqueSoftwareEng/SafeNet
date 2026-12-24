import api from "@/lib/api";
import { ApiResponse } from "@/types";
import { isAxiosError } from "axios";

type AdminBlogsFailure = { error: true; message: string };

function adminBlogRequestError(err: unknown): AdminBlogsFailure {
    if (isAxiosError(err)) {
        const body = err.response?.data as { message?: unknown } | undefined;
        const raw = body?.message ?? err.message ?? "An unexpected error occurred";
        const message = typeof raw === "string" ? raw : String(raw);
        return { error: true, message };
    }
    return { error: true, message: "An unexpected error occurred" };
}

export interface BlogResponse {
    id: string;
    organizationId: string | null;
    organizationName?: string | null;
    title: string;
    content: string;
    excerpt: string;
    category: string;
    author: string;
    image: string;
    readCount: number;
    isPublic: boolean;
    createdAt: Date | string;
}

export type UpdateBlogRequest = Partial<{
    title: string;
    content: string;
    excerpt: string;
    category: string;
    author: string;
    image: string;
    isPublic: boolean;
}>;

export type BlogVisibility = "public" | "private" | "all";

type BlogFilterParams = {
    search?: string;
    visibility?: BlogVisibility;
};

export const AdminBlogsService = {
    getAllBlogs: async (organizationId?: string, filters?: BlogFilterParams) => {
        try {
            let url = "";

            if (organizationId) {
                url = `/admin/organizations/${organizationId}/blogs`;
            }
            else {
                url = `/admin/blogs`;
            }

            const query = new URLSearchParams();
            const trimmedSearch = filters?.search?.trim();
            if (trimmedSearch) {
                query.set("search", trimmedSearch);
            }

            if (filters?.visibility && filters.visibility !== "all") {
                query.set("visibility", filters.visibility);
            }

            if (query.toString()) {
                url = `${url}?${query.toString()}`;
            }

            const response = await api.get<ApiResponse<BlogResponse[]>>(url);
            return response.data;
        } catch (err) {
            return adminBlogRequestError(err);
        }
    },
    getBlogById: async (blogId: string) => {
        try {
            const response = await api.get<ApiResponse<BlogResponse>>(`/admin/blogs/${blogId}`);
            return response.data;
        } catch (err) {
            return adminBlogRequestError(err);
        }
    },
    updateBlog: async (blogId: string, body: UpdateBlogRequest) => {
        try {
            const response = await api.patch<ApiResponse<BlogResponse>>(`/admin/blogs/${blogId}`, body);
            return response.data;
        } catch (err) {
            return adminBlogRequestError(err);
        }
    },
    deleteBlog: async (blogId: string) => {
        try {
            await api.delete(`/admin/blogs/${blogId}`);
            return { success: true as const };
        } catch (err) {
            return adminBlogRequestError(err);
        }
    },
}