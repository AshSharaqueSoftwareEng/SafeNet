export type BlogVisibility = "public" | "private" | "all";

export interface CreateBlogRequest {
  title: string;
  content: string;
  excerpt: string;
  category: string;
  author: string;
  image?: string;
  isPublic: boolean;
  organizationId?: string | null;
}

export interface AdminBlogResponse extends Omit<BlogResponse, "organizationId"> {
  organizationId: null;
}

export interface BlogResponse {
  id: string;
  organizationId: string | null;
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
