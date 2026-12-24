import { Request, Response } from "express";
import OpenAI from "openai";
import { KnowledgeBaseModel } from "../models/knowledge-base";
import { sendError, sendSuccess } from "../utils";
import type {
  CreateKnowledgeBaseDto,
  UpdateKnowledgeBaseDto,
  BulkCreateKnowledgeBaseDto,
} from "../validators/knowledge-base.dto";

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

async function generateEmbedding(text: string): Promise<number[]> {
  const response = await openai.embeddings.create({
    model: "text-embedding-3-small",
    input: text,
  });
  return response.data[0].embedding;
}

// GET /admin/knowledge-base
export const GetAllKnowledgeBaseController = async (req: Request, res: Response) => {
  const { category, search } = req.query as { category?: string; search?: string };
  try {
    const items = await KnowledgeBaseModel.findAll({ category, search });
    return sendSuccess(res, { data: items });
  } catch (error) {
    console.error("Failed to get knowledge base", error);
    return sendError(res, { message: "Failed to get knowledge base", statusCode: 500 });
  }
};

// GET /admin/knowledge-base/:id
export const GetKnowledgeBaseByIdController = async (req: Request, res: Response) => {
  const { id } = req.params;
  try {
    const item = await KnowledgeBaseModel.findById(id);
    if (!item) return sendError(res, { message: "Knowledge base entry not found", statusCode: 404 });
    return sendSuccess(res, { data: item });
  } catch (error) {
    console.error("Failed to get knowledge base entry", error);
    return sendError(res, { message: "Failed to get knowledge base entry", statusCode: 500 });
  }
};

// POST /admin/knowledge-base
export const CreateKnowledgeBaseController = async (req: Request, res: Response) => {
  const { title, content, category, tags } = req.body as CreateKnowledgeBaseDto;
  try {
    const vector = await generateEmbedding(`${title}\n\n${content}\n\n${category}\n\n${tags.join(",")}`);
    const item = await KnowledgeBaseModel.create({ title, content, category, tags, vector });
    return sendSuccess(res, { data: item, statusCode: 201 });
  } catch (error) {
    console.error("Failed to create knowledge base entry", error);
    return sendError(res, { message: "Failed to create knowledge base entry", statusCode: 500 });
  }
};

// PATCH /admin/knowledge-base/:id
export const UpdateKnowledgeBaseController = async (req: Request, res: Response) => {
  const { id } = req.params;
  const partial = req.body as UpdateKnowledgeBaseDto;

  try {
    const update: Record<string, unknown> = { ...partial };

    if (partial.title !== undefined || partial.content !== undefined) {
      const existing = await KnowledgeBaseModel.findById(id);
      if (!existing) return sendError(res, { message: "Knowledge base entry not found", statusCode: 404 });

      const embeddingText = `${partial.title ?? existing.title}\n\n${partial.content ?? existing.content}`;
      update.vector = await generateEmbedding(embeddingText);
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const updated = await KnowledgeBaseModel.update(id, update as any);
    if (!updated) return sendError(res, { message: "Knowledge base entry not found", statusCode: 404 });
    return sendSuccess(res, { data: updated });
  } catch (error) {
    console.error("Failed to update knowledge base entry", error);
    return sendError(res, { message: "Failed to update knowledge base entry", statusCode: 500 });
  }
};

// POST /admin/knowledge-base-bulk-upload
export const BulkCreateKnowledgeBaseController = async (req: Request, res: Response) => {
  const entries = req.body as BulkCreateKnowledgeBaseDto;

  const results: { index: number; title: string; success: boolean; error?: string }[] = [];

  for (let i = 0; i < entries.length; i++) {
    const { title, content, category, tags } = entries[i];
    try {
      const vector = await generateEmbedding(`${title}\n\n${content}\n\n${category}\n\n${tags.join(",")}`);
      await KnowledgeBaseModel.create({ title, content, category, tags, vector });
      results.push({ index: i, title, success: true });
    } catch (error) {
      console.error(`Bulk upload: failed to create entry at index ${i}`, error);
      results.push({ index: i, title, success: false, error: "Failed to save or embed entry" });
    }
  }

  const succeeded = results.filter((r) => r.success).length;
  const failed = results.filter((r) => !r.success).length;

  return sendSuccess(res, {
    data: { succeeded, failed, results },
    statusCode: failed === entries.length ? 422 : 201,
  });
};

// DELETE /admin/knowledge-base/:id
export const DeleteKnowledgeBaseController = async (req: Request, res: Response) => {
  const { id } = req.params;
  try {
    const deleted = await KnowledgeBaseModel.delete(id);
    if (!deleted) return sendError(res, { message: "Knowledge base entry not found", statusCode: 404 });
    return sendSuccess(res, { message: "Knowledge base entry deleted" });
  } catch (error) {
    console.error("Failed to delete knowledge base entry", error);
    return sendError(res, { message: "Failed to delete knowledge base entry", statusCode: 500 });
  }
};
