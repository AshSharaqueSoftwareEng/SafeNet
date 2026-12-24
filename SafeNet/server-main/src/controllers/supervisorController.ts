// controllers/supervisorController.ts

import { Request, Response } from "express";
import { eq, and, inArray }  from "drizzle-orm";
import crypto                 from "crypto";
import bcrypt                 from "bcryptjs";

import { db }                 from "../db";
import {
  supervisors,
  batchSupervisors,
  batches,
  usersTable,
  organizations,
}                             from "../db/schema";
import { sendSupervisorInvite } from "../utils/mailer";
import config                   from "../config/config";
import { AuthenticatedRequest } from "../middlewares";

// ── helpers ───────────────────────────────────────────────────────────────────

function makeInviteToken(): string {
  return crypto.randomBytes(32).toString("hex");
}

interface BatchInfo { id: string; name: string; assignedAt: Date; }

function formatSupervisor(row: typeof supervisors.$inferSelect, assignedBatches: BatchInfo[] = []) {
  return {
    id:             row.id,
    firstName:      row.firstName,
    lastName:       row.lastName,
    email:          row.email,
    phone:          row.phone ?? null,
    status:         row.status,
    assignedBatches,
    createdAt:      row.createdAt,
    lastLoginAt:    row.lastLoginAt ?? null,
  };
}

// ── lookup helper: resolve supervisor profile from usersTable user_id ─────────
async function getSupProfileByUserId(userId: number) {
  const rows = await db
    .select()
    .from(supervisors)
    .where(eq(supervisors.userId, userId))
    .limit(1);
  return rows[0] ?? null;
}

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/supervisors/org/:orgId
// ─────────────────────────────────────────────────────────────────────────────
export async function getAllSupervisors(req: Request, res: Response) {
  const { orgId } = req.params;
  try {
    const supRows = await db
      .select()
      .from(supervisors)
      .where(eq(supervisors.orgId, orgId))
      .orderBy(supervisors.createdAt);

    if (supRows.length === 0) {
      return res.json({ success: true, data: [] });
    }

    const supIds = supRows.map((s) => s.id);

    const assignmentRows = await db
      .select({
        supervisorId: batchSupervisors.supervisorId,
        assignedAt:   batchSupervisors.assignedAt,
        batchId:      batches.id,
        batchName:    batches.name,
      })
      .from(batchSupervisors)
      .innerJoin(batches, eq(batches.id, batchSupervisors.batchId))
      .where(inArray(batchSupervisors.supervisorId, supIds));

    const batchMap: Record<string, BatchInfo[]> = {};
    for (const row of assignmentRows) {
      if (!batchMap[row.supervisorId]) batchMap[row.supervisorId] = [];
      batchMap[row.supervisorId].push({
        id:         row.batchId,
        name:       row.batchName,
        assignedAt: row.assignedAt,
      });
    }

    const data = supRows.map((s) => formatSupervisor(s, batchMap[s.id] ?? []));
    return res.json({ success: true, data });

  } catch (err) {
    console.error("[supervisor] getAllSupervisors:", err);
    return res.status(500).json({ success: false, message: "Server error." });
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// POST /api/supervisors/org/:orgId
// Body: { firstName, lastName, email, phone? }
// ─────────────────────────────────────────────────────────────────────────────
export async function createSupervisor(req: Request, res: Response) {
  const { orgId } = req.params;
  const { firstName, lastName, email, phone } = req.body as {
    firstName: string; lastName: string; email: string; phone?: string;
  };

  if (!firstName?.trim() || !lastName?.trim() || !email?.trim()) {
    return res.status(400).json({ success: false, message: "firstName, lastName and email are required." });
  }

  const normalizedEmail = email.toLowerCase().trim();

  try {
    const existing = await db
      .select({ id: supervisors.id })
      .from(supervisors)
      .where(and(eq(supervisors.orgId, orgId), eq(supervisors.email, normalizedEmail)))
      .limit(1);

    if (existing.length > 0) {
      return res.status(409).json({
        success: false,
        message: "A supervisor with this email already exists in your organisation.",
      });
    }

    const inviteToken = makeInviteToken();

    const [newSupervisor] = await db
      .insert(supervisors)
      .values({
        orgId,
        firstName: firstName.trim(),
        lastName:  lastName.trim(),
        email:     normalizedEmail,
        phone:     phone?.trim() || null,
        status:    "invited",
        mustChangePassword: false,
        inviteToken,
        inviteSentAt: new Date(),
      })
      .returning();

    sendSupervisorInvite({
      to:        newSupervisor.email,
      firstName: newSupervisor.firstName,
      inviteUrl: `${process.env.FRONTEND_URL}/supervisor/accept-invite?token=${inviteToken}`,
    }).catch((err) => console.warn("[supervisor] invite email failed:", err.message));

    return res.status(201).json({
      success: true,
      data:    formatSupervisor(newSupervisor, []),
      message: "Supervisor invited successfully.",
    });

  } catch (err) {
    console.error("[supervisor] createSupervisor:", err);
    return res.status(500).json({ success: false, message: "Server error." });
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// PUT /api/supervisors/org/:orgId/:supervisorId
// ─────────────────────────────────────────────────────────────────────────────
export async function updateSupervisor(req: Request, res: Response) {
  const { orgId, supervisorId } = req.params;
  const { firstName, lastName, email, phone } = req.body as Partial<{
    firstName: string; lastName: string; email: string; phone: string;
  }>;

  try {
    const existing = await db
      .select()
      .from(supervisors)
      .where(and(eq(supervisors.id, supervisorId), eq(supervisors.orgId, orgId)))
      .limit(1);

    if (existing.length === 0) {
      return res.status(404).json({ success: false, message: "Supervisor not found." });
    }

    const updates: Partial<typeof supervisors.$inferInsert> = {
      updatedAt: new Date(),
    };
    if (firstName !== undefined) updates.firstName = firstName.trim();
    if (lastName  !== undefined) updates.lastName  = lastName.trim();
    if (email     !== undefined) updates.email     = email.toLowerCase().trim();
    if (phone     !== undefined) updates.phone     = phone.trim() || null;

    const [updated] = await db
      .update(supervisors)
      .set(updates)
      .where(and(eq(supervisors.id, supervisorId), eq(supervisors.orgId, orgId)))
      .returning();

    return res.json({ success: true, data: formatSupervisor(updated, []) });

  } catch (err) {
    console.error("[supervisor] updateSupervisor:", err);
    return res.status(500).json({ success: false, message: "Server error." });
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// DELETE /api/supervisors/org/:orgId/:supervisorId
// ─────────────────────────────────────────────────────────────────────────────
export async function deleteSupervisor(req: Request, res: Response) {
  const { orgId, supervisorId } = req.params;
  try {
    const deleted = await db
      .delete(supervisors)
      .where(and(eq(supervisors.id, supervisorId), eq(supervisors.orgId, orgId)))
      .returning({ id: supervisors.id });

    if (deleted.length === 0) {
      return res.status(404).json({ success: false, message: "Supervisor not found." });
    }

    return res.json({ success: true, message: "Supervisor removed." });

  } catch (err) {
    console.error("[supervisor] deleteSupervisor:", err);
    return res.status(500).json({ success: false, message: "Server error." });
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// POST /api/supervisors/org/:orgId/:supervisorId/resend-invite
// ─────────────────────────────────────────────────────────────────────────────
export async function resendInvite(req: Request, res: Response) {
  const { orgId, supervisorId } = req.params;
  try {
    const existing = await db
      .select()
      .from(supervisors)
      .where(and(eq(supervisors.id, supervisorId), eq(supervisors.orgId, orgId)))
      .limit(1);

    if (existing.length === 0) {
      return res.status(404).json({ success: false, message: "Supervisor not found." });
    }

    const sup = existing[0];
    const newToken = makeInviteToken();

    await db
      .update(supervisors)
      .set({ inviteToken: newToken, inviteSentAt: new Date(), updatedAt: new Date() })
      .where(eq(supervisors.id, supervisorId));

    await sendSupervisorInvite({
      to:        sup.email,
      firstName: sup.firstName,
      inviteUrl: `${process.env.FRONTEND_URL}/supervisor/accept-invite?token=${newToken}`,
    });

    return res.json({ success: true, message: "Invite resent." });

  } catch (err) {
    console.error("[supervisor] resendInvite:", err);
    return res.status(500).json({ success: false, message: "Server error." });
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/supervisors/org/:orgId/batch/:batchId
// ─────────────────────────────────────────────────────────────────────────────
export async function getBatchSupervisors(req: Request, res: Response) {
  const { orgId, batchId } = req.params;
  try {
    const rows = await db
      .select({
        supervisorId: batchSupervisors.supervisorId,
        assignedAt:   batchSupervisors.assignedAt,
        supId:        supervisors.id,
        firstName:    supervisors.firstName,
        lastName:     supervisors.lastName,
        email:        supervisors.email,
        status:       supervisors.status,
      })
      .from(batchSupervisors)
      .innerJoin(supervisors, eq(supervisors.id, batchSupervisors.supervisorId))
      .where(
        and(
          eq(batchSupervisors.batchId, batchId),
          eq(supervisors.orgId, orgId),
        )
      )
      .orderBy(batchSupervisors.assignedAt);

    const data = rows.map((row) => ({
      supervisorId: row.supervisorId,
      batchId,
      assignedAt:   row.assignedAt,
      supervisor: {
        id:        row.supId,
        firstName: row.firstName,
        lastName:  row.lastName,
        email:     row.email,
        status:    row.status,
      },
    }));

    return res.json({ success: true, data });

  } catch (err) {
    console.error("[supervisor] getBatchSupervisors:", err);
    return res.status(500).json({ success: false, message: "Server error." });
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// POST /api/supervisors/org/:orgId/batch/:batchId
// Body: { supervisorId }
// ─────────────────────────────────────────────────────────────────────────────
export async function assignSupervisorToBatch(req: Request, res: Response) {
  const { orgId, batchId }    = req.params;
  const { supervisorId }      = req.body as { supervisorId: string };

  if (!supervisorId) {
    return res.status(400).json({ success: false, message: "supervisorId is required." });
  }

  try {
    const supCheck = await db
      .select({ id: supervisors.id })
      .from(supervisors)
      .where(and(eq(supervisors.id, supervisorId), eq(supervisors.orgId, orgId)))
      .limit(1);

    if (supCheck.length === 0) {
      return res.status(404).json({ success: false, message: "Supervisor not found in this organisation." });
    }

    const batchCheck = await db
      .select({ id: batches.id })
      .from(batches)
      .where(and(eq(batches.id, batchId), eq(batches.organizationId, orgId)))
      .limit(1);

    if (batchCheck.length === 0) {
      return res.status(404).json({ success: false, message: "Batch not found." });
    }

    await db
      .insert(batchSupervisors)
      .values({ batchId, supervisorId })
      .onConflictDoNothing();

    return res.status(201).json({ success: true, message: "Supervisor assigned to batch." });

  } catch (err) {
    console.error("[supervisor] assignSupervisorToBatch:", err);
    return res.status(500).json({ success: false, message: "Server error." });
  }
}

export async function unassignSupervisorFromBatch(req: Request, res: Response) {
  const { orgId, batchId, supervisorId } = req.params;
  try {
    const supCheck = await db
      .select({ id: supervisors.id })
      .from(supervisors)
      .where(and(eq(supervisors.id, supervisorId), eq(supervisors.orgId, orgId)))
      .limit(1);

    if (supCheck.length === 0) {
      return res.status(404).json({ success: false, message: "Supervisor not found." });
    }

    await db
      .delete(batchSupervisors)
      .where(
        and(
          eq(batchSupervisors.batchId, batchId),
          eq(batchSupervisors.supervisorId, supervisorId),
        )
      );

    return res.json({ success: true, message: "Supervisor removed from batch." });

  } catch (err) {
    console.error("[supervisor] unassignSupervisorFromBatch:", err);
    return res.status(500).json({ success: false, message: "Server error." });
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// POST /api/supervisors/accept-invite
// Body: { token, password }
// Creates a usersTable row and links it to the supervisor profile.
// ─────────────────────────────────────────────────────────────────────────────
export async function acceptInvite(req: Request, res: Response) {
  const { token, password } = req.body as { token: string; password: string };

  if (!token || !password) {
    return res.status(400).json({ success: false, message: "Token and password are required." });
  }
  if (password.length < 8) {
    return res.status(400).json({ success: false, message: "Password must be at least 8 characters." });
  }

  try {
    const supRows = await db
      .select()
      .from(supervisors)
      .where(eq(supervisors.inviteToken, token))
      .limit(1);

    if (supRows.length === 0) {
      return res.status(404).json({ success: false, message: "Invalid or expired invite link." });
    }

    const sup = supRows[0];

    if (sup.status === "active") {
      return res.status(400).json({ success: false, message: "This invite has already been used. Please log in." });
    }

    const INVITE_TTL_MS = 7 * 24 * 60 * 60 * 1000;
    if (sup.inviteSentAt && Date.now() - sup.inviteSentAt.getTime() > INVITE_TTL_MS) {
      return res.status(400).json({ success: false, message: "This invite link has expired. Ask your organisation admin to resend the invite." });
    }

    const hashedPw = await bcrypt.hash(password, 12);

    // Check if this email already exists in usersTable (edge case: supervisor was once a student)
    const existingUser = await db
      .select({ user_id: usersTable.user_id })
      .from(usersTable)
      .where(eq(usersTable.email, sup.email))
      .limit(1);

    let userId: number;

    if (existingUser.length > 0) {
      // Re-use existing user row — upgrade role and set the new org + hash
      userId = existingUser[0].user_id;
      await db
        .update(usersTable)
        .set({ role: "supervisor", organizationId: sup.orgId, hash: hashedPw })
        .where(eq(usersTable.user_id, userId));
    } else {
      // Create a fresh usersTable row; username = email (same convention as students)
      const [newUser] = await db
        .insert(usersTable)
        .values({
          username:       sup.email,
          email:          sup.email,
          firstName:      sup.firstName,
          lastName:       sup.lastName,
          hash:           hashedPw,
          role:           "supervisor",
          organizationId: sup.orgId,
        })
        .returning({ user_id: usersTable.user_id });
      userId = newUser.user_id;
    }

    // Mark supervisor profile as active, link userId, clear invite token and legacy hash
    await db
      .update(supervisors)
      .set({
        status:      "active",
        userId,
        inviteToken: null,
        lastLoginAt: new Date(),
        updatedAt:   new Date(),
      })
      .where(eq(supervisors.id, sup.id));

    return res.json({
      success: true,
      message: "Account activated. You can now log in.",
      data: { email: sup.email },
    });

  } catch (err) {
    console.error("[supervisor] acceptInvite:", err);
    return res.status(500).json({ success: false, message: "Server error." });
  }
}

// ── GET /api/supervisors/me ───────────────────────────────────────────────────
export async function getSupervisorMe(req: AuthenticatedRequest, res: Response) {
  const userId = req.user?.id as number | undefined;
  if (!userId) return res.status(401).json({ success: false, message: "Unauthenticated." });
  try {
    const sup = await getSupProfileByUserId(userId);
    if (!sup) return res.status(404).json({ success: false, message: "Not found." });
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { inviteToken, ...safe } = sup;
    return res.json({ success: true, data: { ...safe, mustChangePassword: sup.mustChangePassword } });
  } catch (err) {
    return res.status(500).json({ success: false, message: "Server error." });
  }
}

// ── GET /api/supervisors/my-batches ──────────────────────────────────────────
export async function getSupervisorBatches(req: AuthenticatedRequest, res: Response) {
  const userId = req.user?.id as number | undefined;
  if (!userId) return res.status(401).json({ success: false, message: "Unauthenticated." });
  try {
    const sup = await getSupProfileByUserId(userId);
    if (!sup) return res.status(404).json({ success: false, message: "Supervisor not found." });

    const rows = await db
      .select({ id: batches.id, name: batches.name, description: batches.description, createdAt: batches.createdAt })
      .from(batchSupervisors)
      .innerJoin(batches, eq(batches.id, batchSupervisors.batchId))
      .where(eq(batchSupervisors.supervisorId, sup.id));
    return res.json({ success: true, data: rows });
  } catch (err) {
    return res.status(500).json({ success: false, message: "Server error." });
  }
}

// ── GET /api/supervisors/my-batches/:batchId/students ────────────────────────
export async function getSupervisorStudents(req: AuthenticatedRequest, res: Response) {
  const userId   = req.user?.id as number | undefined;
  const { batchId } = req.params;
  if (!userId) return res.status(401).json({ success: false, message: "Unauthenticated." });
  try {
    const sup = await getSupProfileByUserId(userId);
    if (!sup) return res.status(404).json({ success: false, message: "Supervisor not found." });

    const check = await db.select().from(batchSupervisors)
      .where(and(eq(batchSupervisors.supervisorId, sup.id), eq(batchSupervisors.batchId, batchId))).limit(1);
    if (!check[0]) return res.status(403).json({ success: false, message: "Not assigned to this batch." });

    const students = await db
      .select({
        user_id: usersTable.user_id, firstName: usersTable.firstName,
        lastName: usersTable.lastName, email: usersTable.email, batchId: usersTable.batchId,
      })
      .from(usersTable)
      .where(eq(usersTable.batchId, batchId));

    return res.json({ success: true, data: students });
  } catch (err) {
    return res.status(500).json({ success: false, message: "Server error." });
  }
}

// ── POST /api/supervisors/change-password ─────────────────────────────────────
export async function changeSupervisorPassword(req: AuthenticatedRequest, res: Response) {
  const userId = req.user?.id as number | undefined;
  const { currentPassword, newPassword } = req.body as { currentPassword: string; newPassword: string };
  if (!currentPassword || !newPassword)
    return res.status(400).json({ success: false, message: "currentPassword and newPassword are required." });
  if (newPassword.length < 8)
    return res.status(400).json({ success: false, message: "New password must be at least 8 characters." });

  try {
    // Fetch hash from usersTable (not supervisors)
    const userRows = await db
      .select({ hash: usersTable.hash, user_id: usersTable.user_id })
      .from(usersTable)
      .where(eq(usersTable.user_id, userId as number))
      .limit(1);

    if (!userRows[0] || !userRows[0].hash)
      return res.status(404).json({ success: false, message: "User not found." });

    const valid = await bcrypt.compare(currentPassword, userRows[0].hash);
    if (!valid)
      return res.status(401).json({ success: false, message: "Current password is incorrect." });

    const hashed = await bcrypt.hash(newPassword, 12);

    // Update hash in usersTable
    await db.update(usersTable)
      .set({ hash: hashed })
      .where(eq(usersTable.user_id, userId as number));

    // Clear mustChangePassword on the supervisor profile
    await db.update(supervisors)
      .set({ mustChangePassword: false, updatedAt: new Date() })
      .where(eq(supervisors.userId, userId as number));

    return res.json({ success: true, message: "Password updated successfully." });
  } catch (err) {
    return res.status(500).json({ success: false, message: "Server error." });
  }
}
