import { Router } from "express";
import multer from "multer";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { bulkUploadStudents } from "../controllers/org-controllers/bulk-upload.controller";
import { useGuard } from "../middlewares/guard";
import { db } from "../db/db";
import { usersTable, batches, organizations } from "../db/schema";
import { eq, and, inArray } from "drizzle-orm";
import { sendError, sendSuccess } from "../utils";
import { sendStudentInvite } from "../utils/mailer";
import config from "../config/config";

const router = Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024 } });

// Bulk upload — accepts multipart (Excel) or JSON body
router.post("/org/:orgId/bulk", useGuard, upload.single("file"), (req, res) =>
  bulkUploadStudents(req, res)
);

// List all students in an org, optionally filtered by batchId
router.get("/org/:orgId", useGuard, async (req, res) => {
  const { orgId } = req.params;
  const { batchId } = req.query;

  const condition = batchId
    ? and(eq(usersTable.organizationId, orgId), eq(usersTable.batchId, batchId as string), eq(usersTable.role, "student"))
    : and(
      eq(usersTable.organizationId, orgId),
      eq(usersTable.role, "student")
    )

  const students = await db
    .select({
      user_id: usersTable.user_id,
      firstName: usersTable.firstName,
      lastName: usersTable.lastName,
      email: usersTable.email,
      batchId: usersTable.batchId,
    })
    .from(usersTable)
    .where(condition);

  return sendSuccess(res, { data: students });
});

// Assign a student to a different batch
router.patch("/:studentId/batch", useGuard, async (req, res) => {
  const { studentId } = req.params;
  const { batchId, orgId } = req.body;

  if (batchId) {
    const batch = await db.query.batches.findFirst({
      where: and(eq(batches.id, batchId), eq(batches.organizationId, orgId)),
    });
    if (!batch) return sendError(res, { message: "Batch not found", statusCode: 404 });
  }

  await db
    .update(usersTable)
    .set({ batchId: batchId ?? null })
    .where(eq(usersTable.user_id, parseInt(studentId)));

  return sendSuccess(res, { message: "Student batch updated" });
});

// ── POST /api/students/org/:orgId/invite-email ────────────────────────────
router.post("/org/:orgId/invite-email", useGuard, async (req, res) => {
  const { orgId } = req.params;
  const { studentIds } = req.body as { studentIds?: number[] };

  const org = await db.query.organizations.findFirst({ where: eq(organizations.id, orgId) });
  if (!org) return sendError(res, { message: "Organisation not found", statusCode: 404 });

  const orgName = org.organizationName ?? "Your Organisation";

  const condition = studentIds?.length
    ? and(eq(usersTable.organizationId, orgId), inArray(usersTable.user_id, studentIds))
    : eq(usersTable.organizationId, orgId);

  const students = await db
    .select({ user_id: usersTable.user_id, firstName: usersTable.firstName, email: usersTable.email })
    .from(usersTable)
    .where(condition);

  if (students.length === 0)
    return sendError(res, { message: "No students found to invite", statusCode: 400 });

  const sent: string[] = [];
  const failed: string[] = [];

  await Promise.all(students.map(async (s) => {
    try {
      // JWT token valid 7 days — carries userId so no DB column needed
      const token = jwt.sign(
        { userId: s.user_id, email: s.email, type: "student_invite" },
        config.JWT_SECRET!,
        { expiresIn: "7d" }
      );
      const acceptUrl = `${process.env.FRONTEND_URL}/student/accept-invite?token=${token}`;
      await sendStudentInvite({ to: s.email, firstName: s.firstName, orgName, acceptUrl });
      sent.push(s.email);
    } catch (err) {
      console.error("[invite-email] failed for", s.email, err);
      failed.push(s.email);
    }
  }));

  return sendSuccess(res, {
    message: `Invites sent: ${sent.length} succeeded, ${failed.length} failed.`,
    data: { sent, failed },
  });
});

// ── POST /api/students/accept-invite ──────────────────────────────────────
// Body: { token, password }
router.post("/accept-invite", async (req, res) => {
  const { token, password } = req.body as { token: string; password: string };

  if (!token || !password)
    return sendError(res, { message: "Token and password are required.", statusCode: 400 });
  if (password.length < 8)
    return sendError(res, { message: "Password must be at least 8 characters.", statusCode: 400 });

  let payload: any;
  try {
    payload = jwt.verify(token, config.JWT_SECRET!);
  } catch {
    return sendError(res, { message: "Invalid or expired invite link.", statusCode: 400 });
  }

  if (payload.type !== "student_invite")
    return sendError(res, { message: "Invalid invite token.", statusCode: 400 });

  const student = await db.query.usersTable.findFirst({
    where: eq(usersTable.user_id, payload.userId),
  });
  if (!student)
    return sendError(res, { message: "Student account not found.", statusCode: 404 });

  const hash = await bcrypt.hash(password, 10);
  await db.update(usersTable).set({ hash }).where(eq(usersTable.user_id, payload.userId));

  // Auto-login: issue JWT + set cookies
  const authToken = jwt.sign(
    { id: student.user_id, username: student.username, email: student.email,
      role: student.role, organizationId: student.organizationId ?? null,
      effectiveRole: student.organizationId ? "org_student" : "student" },
    config.JWT_SECRET!,
    { expiresIn: "7d" }
  );

  const isProd = config.NODE_ENV?.trim() === "production";
  const cookieOpts = {
    httpOnly: false, secure: isProd,
    sameSite: (isProd ? "none" : "lax") as "none" | "lax",
    maxAge: 7 * 24 * 3600000,
  };
  res.cookie("token", authToken, { ...cookieOpts, httpOnly: true });
  res.cookie("effectiveRole", student.organizationId ? "org_student" : "student", cookieOpts);
  res.cookie("studentId", String(student.user_id), cookieOpts);
  if (student.organizationId) res.cookie("orgId", student.organizationId, cookieOpts);

  return sendSuccess(res, {
    message: "Account activated.",
    data: { email: student.email, effectiveRole: student.organizationId ? "org_student" : "student" },
  });
});

export { router as studentRouter };
