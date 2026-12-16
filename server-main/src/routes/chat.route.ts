import { Router, Response } from "express";
import { useGuard, AuthenticatedRequest } from "../middlewares";
import { db } from "../db";
import { chatMessages, usersTable, supervisors } from "../db/schema";
import { eq, and, or, desc, asc } from "drizzle-orm";
import { sendSuccess, sendError } from "../utils";

const router = Router();

// ── GET /api/chat/dm/:supervisorId/:studentId  — message history ──────────────
router.get("/dm/:supervisorId/:studentId", useGuard, async (req: AuthenticatedRequest, res: Response) => {
  const { supervisorId, studentId } = req.params;
  const sid = parseInt(studentId);
  const user = req.user!;

  // Only the supervisor or the student themselves can read this thread
  const isSupervisor = user.effectiveRole === "supervisor" && (user as any).supervisorProfileId === supervisorId;
  const isStudent    = (user.effectiveRole === "student" || user.effectiveRole === "org_student") && Number(user.id) === sid;
  const isOrg        = user.effectiveRole === "organization";
  if (!isSupervisor && !isStudent && !isOrg)
    return sendError(res, { message: "Access denied", statusCode: 403 });

  const msgs = await db.select().from(chatMessages)
    .where(and(eq(chatMessages.supervisorId, supervisorId), eq(chatMessages.studentId, sid)))
    .orderBy(asc(chatMessages.createdAt))
    .limit(200);

  return sendSuccess(res, { data: msgs });
});

// ── GET /api/chat/broadcast/:orgId  — org announcement history ───────────────
router.get("/broadcast/:orgId", useGuard, async (req: AuthenticatedRequest, res: Response) => {
  const { orgId } = req.params;
  const msgs = await db.select().from(chatMessages)
    .where(and(eq(chatMessages.orgId, orgId), eq(chatMessages.roomType, "org_broadcast")))
    .orderBy(asc(chatMessages.createdAt))
    .limit(200);
  return sendSuccess(res, { data: msgs });
});

// ── GET /api/chat/conversations/:supervisorId  — list student threads ─────────
// Returns one row per student the supervisor has chatted with, with last message
router.get("/conversations/:supervisorId", useGuard, async (req: AuthenticatedRequest, res: Response) => {
  const { supervisorId } = req.params;
  const user = req.user!;
  const isSupervisor = user.effectiveRole === "supervisor" && (user as any).supervisorProfileId === supervisorId;
  const isOrg        = user.effectiveRole === "organization";
  if (!isSupervisor && !isOrg)
    return sendError(res, { message: "Access denied", statusCode: 403 });

  // Get all distinct students this supervisor has a thread with
  const threads = await db.selectDistinctOn([chatMessages.studentId], {
    studentId:   chatMessages.studentId,
    supervisorId: chatMessages.supervisorId,
    lastMessage: chatMessages.content,
    lastAt:      chatMessages.createdAt,
    readAt:      chatMessages.readAt,
  })
  .from(chatMessages)
  .where(eq(chatMessages.supervisorId, supervisorId))
  .orderBy(chatMessages.studentId, desc(chatMessages.createdAt));

  // Enrich with student names
  const studentIds = threads.map((t) => t.studentId).filter(Boolean) as number[];
  const students = studentIds.length
    ? await db.select({ user_id: usersTable.user_id, firstName: usersTable.firstName, lastName: usersTable.lastName, email: usersTable.email })
        .from(usersTable)
        .where(or(...studentIds.map((id) => eq(usersTable.user_id, id))))
    : [];
  const nameMap = new Map(students.map((s) => [s.user_id, s]));

  const data = threads.map((t) => ({
    ...t,
    student: t.studentId ? nameMap.get(t.studentId) ?? null : null,
  }));

  return sendSuccess(res, { data });
});

// ── GET /api/chat/my-conversations  — for students: list their supervisor threads
router.get("/my-conversations", useGuard, async (req: AuthenticatedRequest, res: Response) => {
  const user = req.user!;
  if (user.effectiveRole !== "student" && user.effectiveRole !== "org_student")
    return sendError(res, { message: "Students only", statusCode: 403 });

  const threads = await db.selectDistinctOn([chatMessages.supervisorId], {
    supervisorId: chatMessages.supervisorId,
    studentId:    chatMessages.studentId,
    lastMessage:  chatMessages.content,
    lastAt:       chatMessages.createdAt,
  })
  .from(chatMessages)
  .where(eq(chatMessages.studentId, user.id as number))
  .orderBy(chatMessages.supervisorId, desc(chatMessages.createdAt));

  const supIds = threads.map((t) => t.supervisorId).filter(Boolean) as string[];
  const sups = supIds.length
    ? await db.select({ id: supervisors.id, firstName: supervisors.firstName, lastName: supervisors.lastName, email: supervisors.email })
        .from(supervisors)
        .where(or(...supIds.map((id) => eq(supervisors.id, id))))
    : [];
  const supMap = new Map(sups.map((s) => [s.id, s]));

  const data = threads.map((t) => ({
    ...t,
    supervisor: t.supervisorId ? supMap.get(t.supervisorId) ?? null : null,
  }));

  return sendSuccess(res, { data });
});

export { router as chatRouter };
