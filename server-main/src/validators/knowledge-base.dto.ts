import { z } from "zod";

const entrySchema = z.object({
  title: z.string().min(1, "Title is required").transform((s) => s.trim()),
  content: z.string().min(1, "Content is required").transform((s) => s.trim()),
  category: z.string().min(1, "Category is required").transform((s) => s.trim()),
  tags: z.array(z.string()).optional().default([]),
});

export const createKnowledgeBaseSchema = entrySchema;

export const updateKnowledgeBaseSchema = entrySchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: "No fields provided to update",
  });

export const bulkCreateKnowledgeBaseSchema = z
  .array(entrySchema)
  .min(1, "Request body must be a non-empty array of entries")
  .max(200, "Maximum 200 entries per bulk upload");

export const knowledgeBaseQuerySchema = z.object({
  category: z.string().optional(),
  search: z.string().optional(),
});

export type CreateKnowledgeBaseDto = z.infer<typeof createKnowledgeBaseSchema>;
export type UpdateKnowledgeBaseDto = z.infer<typeof updateKnowledgeBaseSchema>;
export type BulkCreateKnowledgeBaseDto = z.infer<typeof bulkCreateKnowledgeBaseSchema>;
