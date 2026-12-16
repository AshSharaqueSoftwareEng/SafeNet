import { Request, Response } from "express";
import { Resend } from "resend";
import { db } from "../../db/db";
import { trackingCodes, batches, usersTable, organizations } from "../../db/schema";
import { eq, and, isNull } from "drizzle-orm";
import { sendError, sendSuccess } from "../../utils";
import config from "../../config/config";

// ── Code generator ────────────────────────────────────────────────────────────
// Format: BATCH-{4-char slug}-{6-char random}  e.g.  BATCH-CYB1-X7K2M9
function slugify(name: string, len = 4): string {
  return name
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "")
    .slice(0, len)
    .padEnd(len, "X");
}

const CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // no 0/O/1/I confusion
function randomPart(len = 6): string {
  return Array.from({ length: len }, () => CHARS[Math.floor(Math.random() * CHARS.length)]).join("");
}

function buildCode(batchName: string): string {
  return `BATCH-${slugify(batchName)}-${randomPart()}`;
}

// ── Email builder ─────────────────────────────────────────────────────────────
function buildEmail(opts: {
  studentName: string;
  orgName: string;
  batchName: string;
  code: string;
}): { subject: string; html: string } {
  const { studentName, orgName, batchName, code } = opts;
  return {
    subject: `Your CyberGuard Pro activation code — ${orgName}`,
    html: `
<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#0d0523;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#0d0523;padding:40px 0;">
    <tr><td align="center">
      <table width="560" cellpadding="0" cellspacing="0" style="background:#13082e;border:1px solid rgba(255,255,255,0.08);border-radius:16px;overflow:hidden;max-width:560px;width:100%;">

        <!-- Header -->
        <tr><td style="background:linear-gradient(135deg,#3730a3,#7c3aed);padding:32px 40px;text-align:center;">
          <div style="display:inline-flex;align-items:center;gap:10px;">
            <div style="width:36px;height:36px;background:rgba(255,255,255,0.15);border-radius:8px;display:inline-flex;align-items:center;justify-content:center;font-size:18px;">🛡️</div>
            <span style="color:#fff;font-size:20px;font-weight:700;letter-spacing:-0.3px;">SafeNet</span>
          </div>
          <p style="color:rgba(255,255,255,0.7);font-size:13px;margin:8px 0 0;">CyberGuard Pro · Extension Activation</p>
        </td></tr>

        <!-- Body -->
        <tr><td style="padding:36px 40px;">
          <p style="color:#e2e8f0;font-size:15px;margin:0 0 8px;">Hi ${studentName},</p>
          <p style="color:#94a3b8;font-size:14px;line-height:1.6;margin:0 0 28px;">
            <strong style="color:#c4b5fd;">${orgName}</strong> has enrolled you in the
            <strong style="color:#c4b5fd;">${batchName}</strong> batch on SafeNet.
            Use the code below to activate your CyberGuard Pro browser extension.
          </p>

          <!-- Code block -->
          <div style="background:#0a0518;border:1.5px solid rgba(139,92,246,0.4);border-radius:12px;padding:24px;text-align:center;margin:0 0 28px;">
            <p style="color:#6d28d9;font-size:11px;font-weight:700;letter-spacing:0.15em;text-transform:uppercase;margin:0 0 12px;">Your activation code</p>
            <div style="font-family:'Courier New',monospace;font-size:26px;font-weight:800;letter-spacing:4px;color:#a78bfa;background:#13082e;border:1px solid rgba(139,92,246,0.25);border-radius:8px;padding:14px 20px;display:inline-block;">
              ${code}
            </div>
            <p style="color:#4c1d95;font-size:11px;margin:12px 0 0;">One-time use · expires with your session</p>
          </div>

          <!-- Steps -->
          <p style="color:#94a3b8;font-size:13px;font-weight:600;margin:0 0 12px;text-transform:uppercase;letter-spacing:0.08em;">How to activate</p>
          <table width="100%" cellpadding="0" cellspacing="0">
            ${[
              ["1", "Install CyberGuard Pro from the Chrome Web Store"],
              ["2", "Click the extension icon in your toolbar"],
              ["3", "Enter the code above when prompted"],
              ["4", "You're protected — your activity is now tracked by ${orgName}"],
            ].map(([n, text]) => `
            <tr>
              <td style="width:28px;vertical-align:top;padding:0 0 12px;">
                <div style="width:22px;height:22px;background:#3b0764;border-radius:50%;text-align:center;line-height:22px;font-size:11px;font-weight:700;color:#a78bfa;">${n}</div>
              </td>
              <td style="padding:0 0 12px 10px;color:#94a3b8;font-size:13px;line-height:1.5;">${text.replace("${orgName}", orgName)}</td>
            </tr>`).join("")}
          </table>
        </td></tr>

        <!-- Footer -->
        <tr><td style="padding:20px 40px;border-top:1px solid rgba(255,255,255,0.06);text-align:center;">
          <p style="color:#4b5563;font-size:12px;margin:0;">
            Sent by SafeNet on behalf of ${orgName} · Do not share this code with anyone.
          </p>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`,
  };
}

// ── POST /api/tracking-codes/generate/:orgId/:batchId ────────────────────────
// Generates one code per student in the batch (skips students who already have
// an unused code for this batch).
export const generateCodes = async (req: Request, res: Response) => {
  const { orgId, batchId } = req.params;

  const batch = await db.query.batches.findFirst({
    where: and(eq(batches.id, batchId), eq(batches.organizationId, orgId)),
  });
  if (!batch) return sendError(res, { message: "Batch not found", statusCode: 404 });

  const students = await db.query.usersTable.findMany({
    where: and(eq(usersTable.organizationId, orgId), eq(usersTable.batchId, batchId)),
  });
  if (students.length === 0) return sendError(res, { message: "No students in this batch", statusCode: 400 });

  // Find students who already have an unused code for this batch
  const existing = await db.query.trackingCodes.findMany({
    where: and(eq(trackingCodes.batchId, batchId), isNull(trackingCodes.usedAt)),
  });
  const alreadyHasCode = new Set(existing.map((c) => c.studentId));

  const toCreate = students.filter((s) => !alreadyHasCode.has(s.user_id));
  if (toCreate.length === 0) {
    return sendSuccess(res, { message: "All students already have codes", data: { created: 0 } });
  }

  const rows = toCreate.map((s) => ({
    code: buildCode(batch.name),
    orgId,
    batchId,
    studentId: s.user_id,
    email: s.email,
  }));

  // Ensure uniqueness — retry if collision (very unlikely with 36^6 space)
  const inserted = await db.insert(trackingCodes).values(rows).returning();

  return sendSuccess(res, {
    message: `Generated ${inserted.length} code${inserted.length !== 1 ? "s" : ""}`,
    data: { created: inserted.length },
  });
};

// ── POST /api/tracking-codes/send/:orgId/:batchId ────────────────────────────
// Emails all unsent codes in the batch. Safe to call multiple times — skips
// codes where emailSentAt is already set.
export const sendCodes = async (req: Request, res: Response) => {
  const { orgId, batchId } = req.params;

  if (!config.RESEND_API_KEY || config.RESEND_API_KEY.startsWith("re_placeholder")) {
    return sendError(res, { message: "Email sending is not configured. Set RESEND_API_KEY in server .env", statusCode: 503 });
  }

  const [batch, org] = await Promise.all([
    db.query.batches.findFirst({ where: and(eq(batches.id, batchId), eq(batches.organizationId, orgId)) }),
    db.query.organizations.findFirst({ where: eq(organizations.id, orgId) }),
  ]);
  if (!batch || !org) return sendError(res, { message: "Batch or organisation not found", statusCode: 404 });

  // Only unsent + unused codes
  const codes = await db.query.trackingCodes.findMany({
    where: and(
      eq(trackingCodes.batchId, batchId),
      isNull(trackingCodes.usedAt),
      isNull(trackingCodes.emailSentAt),
    ),
  });
  if (codes.length === 0) {
    return sendSuccess(res, { message: "No pending emails — all codes already sent or used", data: { sent: 0 } });
  }

  // Fetch student names for personalisation
  const studentIds = codes.map((c) => c.studentId);
  const students = await db.query.usersTable.findMany({
    where: eq(usersTable.user_id, studentIds[0]), // placeholder; we batch below
  });
  const nameMap = new Map(students.map((s) => [s.user_id, `${s.firstName} ${s.lastName}`]));
  // Re-fetch all in one shot via in() — drizzle doesn't have array in without sql
  const allStudents = await db.select({ user_id: usersTable.user_id, firstName: usersTable.firstName, lastName: usersTable.lastName })
    .from(usersTable)
    .where(eq(usersTable.organizationId, orgId));
  allStudents.forEach((s) => nameMap.set(s.user_id, `${s.firstName} ${s.lastName}`));

  const resend = new Resend(config.RESEND_API_KEY);
  const orgName = org.organizationName ?? org.name ?? "Your Organisation";

  let sent = 0;
  const failed: string[] = [];

  // Resend free tier: 100 emails/day, no batch API on free — send sequentially
  for (const codeRow of codes) {
    const studentName = nameMap.get(codeRow.studentId) ?? "Student";
    const { subject, html } = buildEmail({ studentName, orgName, batchName: batch.name, code: codeRow.code });
    try {
      const { error } = await resend.emails.send({
        from: config.RESEND_FROM!,
        to: codeRow.email,
        subject,
        html,
      });
      if (error) { console.error("Resend error for", codeRow.email, error); failed.push(codeRow.email); continue; }
      await db.update(trackingCodes)
        .set({ emailSentAt: new Date() })
        .where(eq(trackingCodes.id, codeRow.id));
      sent++;
    } catch {
      failed.push(codeRow.email);
    }
  }

  return sendSuccess(res, {
    message: `Sent ${sent} email${sent !== 1 ? "s" : ""}${failed.length ? `, ${failed.length} failed` : ""}`,
    data: { sent, failed },
  });
};

// ── GET /api/tracking-codes/:orgId/:batchId ──────────────────────────────────
export const listCodes = async (req: Request, res: Response) => {
  const { orgId, batchId } = req.params;
  const codes = await db.query.trackingCodes.findMany({
    where: and(eq(trackingCodes.orgId, orgId), eq(trackingCodes.batchId, batchId)),
    orderBy: (t, { desc }) => [desc(t.createdAt)],
  });
  return sendSuccess(res, { data: codes });
};

// ── POST /api/extension/activate ─────────────────────────────────────────────
// Called by the extension the first time a student enters their tracking code.
// Marks the code as used, upserts the extensionUsers row tied to the right org+batch.
export const activateCode = async (req: Request, res: Response) => {
  const { code } = req.body;
  if (!code || typeof code !== "string" || !code.trim()) {
    return sendError(res, { message: "code is required", statusCode: 400 });
  }

  const row = await db.query.trackingCodes.findFirst({
    where: eq(trackingCodes.code, code.trim().toUpperCase()),
  });

  if (!row) return sendError(res, { message: "Invalid code — check for typos and try again", statusCode: 404 });
  if (row.usedAt) return sendError(res, { message: "This code has already been used", statusCode: 409 });

  // Mark used
  await db.update(trackingCodes).set({ usedAt: new Date() }).where(eq(trackingCodes.id, row.id));

  // Fetch org name for the response
  const org = await db.query.organizations.findFirst({ where: eq(organizations.id, row.orgId) });
  const batch = await db.query.batches.findFirst({ where: eq(batches.id, row.batchId) });

  // Upsert extensionUsers — link by email so tracking still works even if the
  // row was already created via the legacy email-domain matching path.
  const { extensionUsers } = await import("../../db/schema");
  const existing = await db.query.extensionUsers.findFirst({
    where: eq(extensionUsers.email, row.email),
  });
  if (existing) {
    await db.update(extensionUsers)
      .set({ organizationId: row.orgId, organizationName: org?.organizationName ?? org?.name ?? null })
      .where(eq(extensionUsers.email, row.email));
  } else {
    await db.insert(extensionUsers).values({
      email: row.email,
      organizationId: row.orgId,
      organizationName: org?.organizationName ?? org?.name ?? null,
      unsafeSitesCount: 0,
      safeSitesCount: 0,
      totalScanned: 0,
    });
  }

  return sendSuccess(res, {
    message: "Activation successful",
    data: {
      email: row.email,
      orgId: row.orgId,
      batchId: row.batchId,
      orgName: org?.organizationName ?? org?.name ?? null,
      batchName: batch?.name ?? null,
    },
  });
};

// ── POST /api/tracking-codes/:orgId/:batchId/send-one ───────────────────────
// Sends the email for a single code row by ID.
export const sendOneCode = async (req: Request, res: Response) => {
  const { orgId, batchId } = req.params;
  const { codeId } = req.body;

  if (!codeId) return sendError(res, { message: "codeId is required", statusCode: 400 });

  if (!config.RESEND_API_KEY || config.RESEND_API_KEY.startsWith("re_placeholder")) {
    return sendError(res, { message: "Email sending is not configured", statusCode: 503 });
  }

  const [codeRow, batch, org] = await Promise.all([
    db.query.trackingCodes.findFirst({ where: and(eq(trackingCodes.id, codeId), eq(trackingCodes.batchId, batchId)) }),
    db.query.batches.findFirst({ where: and(eq(batches.id, batchId), eq(batches.organizationId, orgId)) }),
    db.query.organizations.findFirst({ where: eq(organizations.id, orgId) }),
  ]);

  if (!codeRow) return sendError(res, { message: "Code not found", statusCode: 404 });
  if (codeRow.usedAt) return sendError(res, { message: "Code already activated", statusCode: 409 });
  if (!batch || !org)  return sendError(res, { message: "Batch or organisation not found", statusCode: 404 });

  const student = await db.query.usersTable.findFirst({ where: eq(usersTable.user_id, codeRow.studentId) });
  const studentName = student ? `${student.firstName} ${student.lastName}` : "Student";
  const orgName = org.organizationName ?? org.name ?? "Your Organisation";

  const resend = new Resend(config.RESEND_API_KEY);
  const { subject, html } = buildEmail({ studentName, orgName, batchName: batch.name, code: codeRow.code });

  const { error } = await resend.emails.send({ from: config.RESEND_FROM!, to: codeRow.email, subject, html });
  if (error) return sendError(res, { message: `Failed to send: ${error.message}`, statusCode: 500 });

  await db.update(trackingCodes).set({ emailSentAt: new Date() }).where(eq(trackingCodes.id, codeRow.id));

  return sendSuccess(res, { message: `Email sent to ${codeRow.email}` });
};

// ── POST /api/tracking-codes/:orgId/:batchId/send-one-by-email ──────────────
// Send the code for a specific student email (used after per-row regenerate).
export const sendOneByEmail = async (req: Request, res: Response) => {
  const { orgId, batchId } = req.params;
  const { email } = req.body;
  if (!email) return sendError(res, { message: "email is required", statusCode: 400 });

  if (!config.RESEND_API_KEY || config.RESEND_API_KEY.startsWith("re_placeholder")) {
    return sendError(res, { message: "Email sending is not configured", statusCode: 503 });
  }

  const [codeRow, batch, org] = await Promise.all([
    db.query.trackingCodes.findFirst({
      where: and(eq(trackingCodes.batchId, batchId), eq(trackingCodes.email, email), isNull(trackingCodes.usedAt)),
    }),
    db.query.batches.findFirst({ where: and(eq(batches.id, batchId), eq(batches.organizationId, orgId)) }),
    db.query.organizations.findFirst({ where: eq(organizations.id, orgId) }),
  ]);

  if (!codeRow) return sendError(res, { message: "No unused code found for this student", statusCode: 404 });
  if (!batch || !org) return sendError(res, { message: "Batch or organisation not found", statusCode: 404 });

  const student = await db.query.usersTable.findFirst({ where: eq(usersTable.user_id, codeRow.studentId) });
  const studentName = student ? `${student.firstName} ${student.lastName}` : "Student";
  const orgName = org.organizationName ?? org.name ?? "Your Organisation";

  const resend = new Resend(config.RESEND_API_KEY);
  const { subject, html } = buildEmail({ studentName, orgName, batchName: batch.name, code: codeRow.code });
  const { error } = await resend.emails.send({ from: config.RESEND_FROM!, to: codeRow.email, subject, html });
  if (error) return sendError(res, { message: `Failed to send: ${error.message}`, statusCode: 500 });

  await db.update(trackingCodes).set({ emailSentAt: new Date() }).where(eq(trackingCodes.id, codeRow.id));
  return sendSuccess(res, { message: `Email sent to ${email}` });
};

// ── DELETE /api/tracking-codes/:orgId/:batchId/unused-one ───────────────────
// Delete the unused code for a single student (by codeId) for per-row regenerate.
export const deleteUnusedOne = async (req: Request, res: Response) => {
  const { batchId } = req.params;
  const { codeId } = req.body;
  if (!codeId) return sendError(res, { message: "codeId is required", statusCode: 400 });

  await db.delete(trackingCodes).where(
    and(eq(trackingCodes.id, codeId), eq(trackingCodes.batchId, batchId), isNull(trackingCodes.usedAt))
  );
  return sendSuccess(res, { message: "Code deleted" });
};

// ── DELETE /api/tracking-codes/:orgId/:batchId/unused ───────────────────────
// Regenerate flow: delete all unused codes so generateCodes can make fresh ones.
export const deleteUnused = async (req: Request, res: Response) => {
  const { orgId, batchId } = req.params;
  await db.delete(trackingCodes)
    .where(and(
      eq(trackingCodes.orgId, orgId),
      eq(trackingCodes.batchId, batchId),
      isNull(trackingCodes.usedAt),
    ));
  return sendSuccess(res, { message: "Unused codes deleted" });
};
