import { Request, Response } from "express";
import { db } from "../../db/db";
import {
  usersTable, batches, blogs, blogReads,
  quizzes, quizResults, extensionUsers,
} from "../../db/schema";
import { eq, and, inArray, sql } from "drizzle-orm";
import { sendError, sendSuccess } from "../../utils";

// ── Helpers ────────────────────────────────────────────────────────────────

async function getOrgStudents(orgId: string, batchId?: string) {
  const condition = batchId
    ? and(eq(usersTable.organizationId, orgId), eq(usersTable.batchId, batchId))
    : eq(usersTable.organizationId, orgId);

  return db
    .select({
      user_id: usersTable.user_id,
      firstName: usersTable.firstName,
      lastName: usersTable.lastName,
      email: usersTable.email,
      batchId: usersTable.batchId,
    })
    .from(usersTable)
    .where(condition);
}

async function buildStudentMetrics(
  orgId: string,
  studentIds: number[],
  studentEmails: string[]
) {
  if (studentIds.length === 0) return [];

  const [orgBlogs, orgQuizzes, readRows, quizRows, extRows] = await Promise.all([
    db.select({ id: blogs.id }).from(blogs).where(eq(blogs.organizationId, orgId)),
    db.select({ id: quizzes.id }).from(quizzes).where(eq(quizzes.organizationId, orgId)),
    db.select({ studentId: blogReads.studentId, blogId: blogReads.blogId })
      .from(blogReads)
      .where(inArray(blogReads.studentId, studentIds)),
    db.select({ studentId: quizResults.studentId, score: quizResults.score, completed: quizResults.completed })
      .from(quizResults)
      .where(and(inArray(quizResults.studentId, studentIds), eq(quizResults.completed, true))),
    db.select({ email: extensionUsers.email, safeSitesCount: extensionUsers.safeSitesCount, unsafeSitesCount: extensionUsers.unsafeSitesCount, totalScanned: extensionUsers.totalScanned, createdAt: extensionUsers.createdAt })
      .from(extensionUsers)
      .where(inArray(extensionUsers.email, studentEmails)),
  ]);

  const totalBlogs = orgBlogs.length;
  const totalQuizzes = orgQuizzes.length;

  // Index lookups
  const readsByStudent = new Map<number, Set<string>>();
  for (const r of readRows) {
    if (!readsByStudent.has(r.studentId)) readsByStudent.set(r.studentId, new Set());
    readsByStudent.get(r.studentId)!.add(r.blogId);
  }

  const quizzesByStudent = new Map<number, { scores: number[] }>();
  for (const q of quizRows) {
    if (!quizzesByStudent.has(q.studentId)) quizzesByStudent.set(q.studentId, { scores: [] });
    quizzesByStudent.get(q.studentId)!.scores.push(q.score);
  }

  const extByEmail = new Map(extRows.map((e) => [e.email, e]));

  return studentIds.map((id, idx) => {
    const email = studentEmails[idx];
    const blogsRead = readsByStudent.get(id)?.size ?? 0;
    const quizData = quizzesByStudent.get(id);
    const quizCompleted = quizData?.scores.length ?? 0;
    const avgScore = quizData
      ? Math.round(quizData.scores.reduce((a, b) => a + b, 0) / quizData.scores.length)
      : 0;
    const ext = extByEmail.get(email);

    return {
      studentId: id,
      email,
      blogsRead,
      totalBlogs,
      blogReadPct: totalBlogs > 0 ? Math.round((blogsRead / totalBlogs) * 100) : 0,
      quizCompleted,
      totalQuizzes,
      quizCompletionPct: totalQuizzes > 0 ? Math.round((quizCompleted / totalQuizzes) * 100) : 0,
      avgQuizScore: avgScore,
      extensionInstalled: !!ext,
      extensionSafeScans: ext?.safeSitesCount ?? 0,
      extensionUnsafeScans: ext?.unsafeSitesCount ?? 0,
      extensionTotalScans: ext?.totalScanned ?? 0,
      extensionSince: ext?.createdAt ?? null,
    };
  });
}

// ── Controllers ────────────────────────────────────────────────────────────

/** GET /api/analytics/org/:orgId
 *  Query params: batchId (optional) — filters to one batch
 *  Returns: org-level KPIs + per-batch summary + per-student detail
 */
export const getOrgAnalytics = async (req: Request, res: Response) => {
  const { orgId } = req.params;
  const { batchId } = req.query as { batchId?: string };

  // 1. Fetch relevant students
  const students = await getOrgStudents(orgId, batchId);
  if (students.length === 0) {
    return sendSuccess(res, {
      data: { kpis: emptyKpis(), batches: [], students: [] },
    });
  }

  const studentIds = students.map((s) => s.user_id);
  const studentEmails = students.map((s) => s.email);
  const metrics = await buildStudentMetrics(orgId, studentIds, studentEmails);

  // Attach names to metrics
  const nameMap = new Map(students.map((s) => [s.user_id, { firstName: s.firstName, lastName: s.lastName, batchId: s.batchId }]));
  const enriched = metrics.map((m) => ({ ...m, ...nameMap.get(m.studentId) }));

  // 2. Batch summaries (only when not already filtered to one batch)
  const batchList = batchId ? [] : await db.select().from(batches).where(eq(batches.organizationId, orgId));
  const batchSummaries = batchList.map((b) => {
    const batchStudents = enriched.filter((s) => s.batchId === b.id);
    return {
      batchId: b.id,
      batchName: b.name,
      studentCount: batchStudents.length,
      ...aggregateKpis(batchStudents),
    };
  });

  // 3. Org-level KPIs
  const kpis = {
    totalStudents: enriched.length,
    extensionAdoptionPct: enriched.length > 0
      ? Math.round((enriched.filter((s) => s.extensionInstalled).length / enriched.length) * 100)
      : 0,
    ...aggregateKpis(enriched),
  };

  return sendSuccess(res, { data: { kpis, batches: batchSummaries, students: enriched } });
};

/** GET /api/analytics/org/:orgId/student/:studentId — detailed single student view */
export const getStudentAnalytics = async (req: Request, res: Response) => {
  const { orgId, studentId } = req.params;
  const id = parseInt(studentId);

  const student = await db.query.usersTable.findFirst({
    where: and(eq(usersTable.user_id, id), eq(usersTable.organizationId, orgId)),
  });
  if (!student) return sendError(res, { message: "Student not found", statusCode: 404 });

  const [metrics] = await buildStudentMetrics(orgId, [id], [student.email]);
  return sendSuccess(res, { data: { ...metrics, firstName: student.firstName, lastName: student.lastName } });
};

// ── Helpers ────────────────────────────────────────────────────────────────

function emptyKpis() {
  return { avgBlogReadPct: 0, avgQuizCompletionPct: 0, avgQuizScore: 0, extensionAdoptionPct: 0, totalStudents: 0 };
}

function aggregateKpis(students: ReturnType<typeof buildStudentMetrics> extends Promise<infer T> ? T : never) {
  if (students.length === 0) return { avgBlogReadPct: 0, avgQuizCompletionPct: 0, avgQuizScore: 0 };
  const avg = (arr: number[]) => Math.round(arr.reduce((a, b) => a + b, 0) / arr.length);
  return {
    avgBlogReadPct: avg(students.map((s) => s.blogReadPct)),
    avgQuizCompletionPct: avg(students.map((s) => s.quizCompletionPct)),
    avgQuizScore: avg(students.map((s) => s.avgQuizScore)),
  };
}
