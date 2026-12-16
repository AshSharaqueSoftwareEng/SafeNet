import { z } from "zod";

export const createBlogSchema = z.object({
  title: z.string().min(1, "Title is required"),
  content: z.string().min(1, "Content is required"),
  excerpt: z.string().min(1, "Excerpt is required"),
  category: z.string().min(1, "Category is required"),
  author: z.string().min(1, "Author is required"),
  image: z.string().optional(),
  isPublic: z.boolean().optional().default(true),
  organizationId: z.string().nullable().optional().default(null),
});

export const updateBlogSchema = z
  .object({
    title: z.string().min(1).optional(),
    content: z.string().min(1).optional(),
    excerpt: z.string().min(1).optional(),
    category: z.string().min(1).optional(),
    author: z.string().min(1).optional(),
    image: z.string().optional(),
    isPublic: z.boolean().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "No fields provided to update",
  });

export const blogQuerySchema = z.object({
  search: z.string().optional(),
  visibility: z.enum(["public", "private", "all"]).optional(),
});

export type CreateBlogDto = z.infer<typeof createBlogSchema>;
export type UpdateBlogDto = z.infer<typeof updateBlogSchema>;
