import { Request, Response } from "express";
import { db } from "../../db/db";
import { batches, usersTable } from "../../db/schema";
import { eq, and } from "drizzle-orm";
import { sendError, sendSuccess } from "../../utils";

export const createBatch = async (req: Request, res: Response) => {
  const { orgId } = req.params;
  const { name, description } = req.body;
  if (!name?.trim()) return sendError(res, { message: "Batch name is required", statusCode: 400 });

  const [batch] = await db.insert(batches).values({ organizationId: orgId, name: name.trim(), description }).returning();
  return sendSuccess(res, { message: "Batch created", data: batch });
};

export const getBatches = async (req: Request, res: Response) => {
  const { orgId } = req.params;
  const rows = await db.select().from(batches).where(eq(batches.organizationId, orgId));
  return sendSuccess(res, { data: rows });
};

export const updateBatch = async (req: Request, res: Response) => {
  const { orgId, batchId } = req.params;
  const { name, description } = req.body;
  if (!name?.trim()) return sendError(res, { message: "Batch name is required", statusCode: 400 });

  const [updated] = await db
    .update(batches)
    .set({ name: name.trim(), description })
    .where(and(eq(batches.id, batchId), eq(batches.organizationId, orgId)))
    .returning();

  if (!updated) return sendError(res, { message: "Batch not found", statusCode: 404 });
  return sendSuccess(res, { message: "Batch updated", data: updated });
};

export const deleteBatch = async (req: Request, res: Response) => {
  const { orgId, batchId } = req.params;
  const [deleted] = await db
    .delete(batches)
    .where(and(eq(batches.id, batchId), eq(batches.organizationId, orgId)))
    .returning();

  if (!deleted) return sendError(res, { message: "Batch not found", statusCode: 404 });
  return sendSuccess(res, { message: "Batch deleted" });
};

export const getBatchStudents = async (req: Request, res: Response) => {
  const { batchId } = req.params;
  const students = await db
    .select({
      user_id: usersTable.user_id,
      firstName: usersTable.firstName,
      lastName: usersTable.lastName,
      email: usersTable.email,
      batchId: usersTable.batchId,
    })
    .from(usersTable)
    .where(eq(usersTable.batchId, batchId));

  return sendSuccess(res, { data: students });
};
