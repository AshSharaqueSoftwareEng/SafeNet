import { Request, Response } from "express";
import * as XLSX from "xlsx";
import bcrypt from "bcryptjs";
import { db } from "../../db/db";
import { usersTable, batches } from "../../db/schema";
import { eq, and } from "drizzle-orm";
import { sendError, sendSuccess } from "../../utils";

interface StudentRow {
  firstName: string;
  lastName: string;
  email: string;
  password?: string;
}

function normalizeRow(raw: Record<string, unknown>): StudentRow | null {
  // Accept both camelCase and common spreadsheet header variations
  const firstName = String(
    raw.firstName ?? raw.first_name ?? raw.FirstName ?? raw["First Name"] ?? ""
  ).trim();
  const lastName = String(
    raw.lastName ?? raw.last_name ?? raw.LastName ?? raw["Last Name"] ?? ""
  ).trim();
  const email = String(raw.email ?? raw.Email ?? raw.EMAIL ?? "").trim().toLowerCase();
  const password = String(raw.password ?? raw.Password ?? "").trim() || undefined;

  if (!firstName || !lastName || !email) return null;
  return { firstName, lastName, email, password };
}

export const bulkUploadStudents = async (req: Request, res: Response) => {
  const { orgId } = req.params;
  const { batchId } = req.body;

  // Validate org owns the batch when provided
  if (batchId) {
    const batch = await db.query.batches.findFirst({
      where: and(eq(batches.id, batchId), eq(batches.organizationId, orgId)),
    });
    if (!batch) return sendError(res, { message: "Batch not found for this organization", statusCode: 404 });
  }

  let rows: StudentRow[] = [];

  if (req.file) {
    // ── Excel upload path ──────────────────────────────────────────────────────
    const workbook = XLSX.read(req.file.buffer, { type: "buffer" });
    const sheet = workbook.Sheets[workbook.SheetNames[0]];
    const raw = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet);
    rows = raw.map(normalizeRow).filter((r): r is StudentRow => r !== null);
  } else if (req.body.students) {
    // ── JSON body path ─────────────────────────────────────────────────────────
    let parsed: unknown;
    try {
      parsed = typeof req.body.students === "string"
        ? JSON.parse(req.body.students)
        : req.body.students;
    } catch {
      return sendError(res, { message: "Invalid JSON in students field", statusCode: 400 });
    }
    if (!Array.isArray(parsed)) {
      return sendError(res, { message: "students must be an array", statusCode: 400 });
    }
    rows = (parsed as Record<string, unknown>[])
      .map(normalizeRow)
      .filter((r): r is StudentRow => r !== null);
  } else {
    return sendError(res, { message: "Provide an Excel file or a students JSON array", statusCode: 400 });
  }

  if (rows.length === 0) {
    return sendError(res, { message: "No valid student rows found", statusCode: 400 });
  }

  const DEFAULT_PASSWORD = "SafeNet@2024";
  const created: string[] = [];
  const skipped: string[] = [];

  for (const row of rows) {
    const existing = await db.query.usersTable.findFirst({
      where: eq(usersTable.email, row.email),
    });

    if (existing) {
      if (existing.organizationId === null) {
        // Unaffiliated student — adopt them into this org and batch
        await db
          .update(usersTable)
          .set({ organizationId: orgId, batchId: batchId ?? null })
          .where(eq(usersTable.email, row.email));
        created.push(row.email);
      } else {
        // Already belongs to an org — skip
        skipped.push(row.email);
      }
      continue;
    }

    const hash = await bcrypt.hash(row.password ?? DEFAULT_PASSWORD, 10);
    await db.insert(usersTable).values({
      username: row.email,
      email: row.email,
      firstName: row.firstName,
      lastName: row.lastName,
      hash,
      role: "student",
      organizationId: orgId,
      batchId: batchId ?? null,
    });
    created.push(row.email);
  }

  return sendSuccess(res, {
    message: `Bulk upload complete: ${created.length} created, ${skipped.length} skipped (already exist)`,
    data: { created, skipped },
  });
};
