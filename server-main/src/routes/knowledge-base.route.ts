import { Router } from "express";
import { Request, Response } from "express";
import { KnowledgeBaseModel } from "../models/knowledge-base";
import { sendError, sendSuccess } from "../utils";
import { useGuard } from "../middlewares";

const router = Router();

// GET /api/knowledge-base?search=...&category=...
// Any authenticated user (student, org, admin) can search the knowledge base.
router.get("/", useGuard, async (req: Request, res: Response) => {
  const { category, search } = req.query as { category?: string; search?: string };
  try {
    const items = await KnowledgeBaseModel.findAll({ category, search });
    return sendSuccess(res, { data: items });
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  } catch (error: any) {
    console.error("Failed to get knowledge base", error);
    return sendError(res, { message: "Failed to get knowledge base", statusCode: 500 });
  }
});

// GET /api/knowledge-base/:id
router.get("/:id", useGuard, async (req: Request, res: Response) => {
  const { id } = req.params;
  try {
    const item = await KnowledgeBaseModel.findById(id);
    if (!item) return sendError(res, { message: "Knowledge base entry not found", statusCode: 404 });
    await KnowledgeBaseModel.incrementViewCount(id);
    return sendSuccess(res, { data: item });
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  } catch (error: any) {
    console.error("Failed to get knowledge base entry", error);
    return sendError(res, { message: "Failed to get knowledge base entry", statusCode: 500 });
  }
});

export { router as knowledgeBaseRouter };
