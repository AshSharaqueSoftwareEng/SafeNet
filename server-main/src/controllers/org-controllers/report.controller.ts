import { Request, Response } from "express";
import PDFDocument from "pdfkit";
import { db } from "../../db/db";
import { usersTable, batches, blogs, blogReads, quizzes, quizResults, extensionUsers, organizations } from "../../db/schema";
import { eq, and, inArray } from "drizzle-orm";
import { sendError } from "../../utils";

// ── Shared data fetch (mirrors analytics controller logic) ─────────────────

async function fetchReportData(orgId: string, batchId?: string) {
  const org = await db.query.organizations.findFirst({ where: eq(organizations.id, orgId) });

  const studentsWhere = batchId
    ? and(eq(usersTable.organizationId, orgId), eq(usersTable.batchId, batchId))
    : eq(usersTable.organizationId, orgId);

  const students = await db
    .select({ user_id: usersTable.user_id, firstName: usersTable.firstName, lastName: usersTable.lastName, email: usersTable.email, batchId: usersTable.batchId })
    .from(usersTable).where(studentsWhere);

  if (students.length === 0) return { org, students: [], rows: [] };

  const ids = students.map((s) => s.user_id);
  const emails = students.map((s) => s.email);

  const [orgBlogs, orgQuizzes, reads, results, exts, batchList] = await Promise.all([
    db.select({ id: blogs.id }).from(blogs).where(eq(blogs.organizationId, orgId)),
    db.select({ id: quizzes.id }).from(quizzes).where(eq(quizzes.organizationId, orgId)),
    db.select({ studentId: blogReads.studentId, blogId: blogReads.blogId }).from(blogReads).where(inArray(blogReads.studentId, ids)),
    db.select({ studentId: quizResults.studentId, score: quizResults.score, completed: quizResults.completed }).from(quizResults).where(and(inArray(quizResults.studentId, ids), eq(quizResults.completed, true))),
    db.select({ email: extensionUsers.email, totalScanned: extensionUsers.totalScanned, unsafeSitesCount: extensionUsers.unsafeSitesCount }).from(extensionUsers).where(inArray(extensionUsers.email, emails)),
    db.select().from(batches).where(eq(batches.organizationId, orgId)),
  ]);

  const totalBlogs = orgBlogs.length;
  const totalQuizzes = orgQuizzes.length;
  const readMap = new Map<number, number>();
  for (const r of reads) readMap.set(r.studentId, (readMap.get(r.studentId) ?? 0) + 1);
  const quizMap = new Map<number, number[]>();
  for (const q of results) { if (!quizMap.has(q.studentId)) quizMap.set(q.studentId, []); quizMap.get(q.studentId)!.push(q.score); }
  const extMap = new Map(exts.map((e) => [e.email, e]));
  const batchNameMap = new Map(batchList.map((b) => [b.id, b.name]));

  const rows = students.map((s) => {
    const blogsRead = readMap.get(s.user_id) ?? 0;
    const scores = quizMap.get(s.user_id) ?? [];
    const avgScore = scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0;
    const ext = extMap.get(s.email);
    return {
      name: `${s.firstName} ${s.lastName}`,
      email: s.email,
      batch: s.batchId ? (batchNameMap.get(s.batchId) ?? "—") : "—",
      blogsRead,
      totalBlogs,
      blogReadPct: totalBlogs > 0 ? Math.round((blogsRead / totalBlogs) * 100) : 0,
      quizCompleted: scores.length,
      totalQuizzes,
      quizCompletionPct: totalQuizzes > 0 ? Math.round((scores.length / totalQuizzes) * 100) : 0,
      avgQuizScore: avgScore,
      extensionInstalled: !!ext ? "Yes" : "No",
      totalScanned: ext?.totalScanned ?? 0,
      threatsBlocked: ext?.unsafeSitesCount ?? 0,
    };
  });

  return { org, rows };
}

// ── CSV ────────────────────────────────────────────────────────────────────

export const downloadCsvReport = async (req: Request, res: Response) => {
  const { orgId } = req.params;
  const { batchId } = req.query as { batchId?: string };

  const { org, rows } = await fetchReportData(orgId, batchId);
  if (!rows || rows.length === 0) return sendError(res, { message: "No data to export", statusCode: 404 });

  const headers = ["Name", "Email", "Batch", "Blogs Read", "Total Blogs", "Blog Read %", "Quizzes Done", "Total Quizzes", "Quiz Completion %", "Avg Quiz Score", "Extension Installed", "Total Scans", "Threats Blocked"];
  const csvLines = [
    `SafeNet Analytics Report — ${org?.organizationName ?? orgId}`,
    `Generated: ${new Date().toISOString()}`,
    "",
    headers.join(","),
    ...rows.map((r) =>
      [r.name, r.email, r.batch, r.blogsRead, r.totalBlogs, r.blogReadPct + "%", r.quizCompleted, r.totalQuizzes, r.quizCompletionPct + "%", r.avgQuizScore, r.extensionInstalled, r.totalScanned, r.threatsBlocked]
        .map((v) => `"${String(v).replace(/"/g, '""')}"`)
        .join(",")
    ),
  ];

  const filename = `safenet-report-${orgId.slice(0, 8)}-${Date.now()}.csv`;
  res.setHeader("Content-Type", "text/csv");
  res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
  res.send(csvLines.join("\n"));
};

// ── PDF ────────────────────────────────────────────────────────────────────

export const downloadPdfReport = async (req: Request, res: Response) => {
  const { orgId } = req.params;
  const { batchId } = req.query as { batchId?: string };

  const { org, rows } = await fetchReportData(orgId, batchId);
  if (!rows || rows.length === 0) return sendError(res, { message: "No data to export", statusCode: 404 });

  const filename = `safenet-report-${orgId.slice(0, 8)}-${Date.now()}.pdf`;
  res.setHeader("Content-Type", "application/pdf");
  res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);

  const doc = new PDFDocument({ margin: 40, size: "A4", layout: "landscape" });
  doc.pipe(res);

  // ── Title block ────────────────────────────────────────────────────────
  doc.fontSize(18).font("Helvetica-Bold").text("SafeNet — Analytics Report", { align: "center" });
  doc.fontSize(11).font("Helvetica").text(`Organization: ${org?.organizationName ?? orgId}`, { align: "center" });
  doc.fontSize(9).fillColor("#666").text(`Generated: ${new Date().toLocaleString()}`, { align: "center" });
  doc.moveDown(1.5);

  // ── KPI summary bar ────────────────────────────────────────────────────
  const avg = (arr: number[]) => arr.length ? Math.round(arr.reduce((a, b) => a + b, 0) / arr.length) : 0;
  const extPct = rows.length ? Math.round((rows.filter((r) => r.extensionInstalled === "Yes").length / rows.length) * 100) : 0;

  doc.fillColor("#000").fontSize(10).font("Helvetica-Bold");
  doc.text(`Total Students: ${rows.length}   |   Avg Blog Read: ${avg(rows.map((r) => r.blogReadPct))}%   |   Avg Quiz Completion: ${avg(rows.map((r) => r.quizCompletionPct))}%   |   Avg Quiz Score: ${avg(rows.map((r) => r.avgQuizScore))}   |   Extension Adoption: ${extPct}%`, { align: "center" });
  doc.moveDown(1);

  // ── Table ──────────────────────────────────────────────────────────────
  const cols = [
    { label: "Name",          width: 110 },
    { label: "Batch",         width: 70  },
    { label: "Blog Read %",   width: 65  },
    { label: "Quiz Done %",   width: 65  },
    { label: "Avg Score",     width: 60  },
    { label: "Extension",     width: 60  },
    { label: "Total Scans",   width: 65  },
    { label: "Threats",       width: 55  },
  ];

  const tableTop = doc.y;
  const rowH = 18;
  let x = doc.page.margins.left;

  // Header row
  doc.rect(x, tableTop, cols.reduce((a, c) => a + c.width, 0), rowH).fill("#3b0764");
  doc.fillColor("#fff").fontSize(8).font("Helvetica-Bold");
  let cx = x;
  for (const col of cols) {
    doc.text(col.label, cx + 4, tableTop + 5, { width: col.width - 8, ellipsis: true });
    cx += col.width;
  }

  // Data rows
  doc.font("Helvetica").fontSize(8);
  rows.forEach((row, i) => {
    const y = tableTop + rowH * (i + 1);
    if (i % 2 === 0) {
      doc.rect(x, y, cols.reduce((a, c) => a + c.width, 0), rowH).fill("#f3f0f8");
    }
    doc.fillColor("#000");
    const values = [row.name, row.batch, `${row.blogReadPct}%`, `${row.quizCompletionPct}%`, String(row.avgQuizScore), row.extensionInstalled, String(row.totalScanned), String(row.threatsBlocked)];
    cx = x;
    values.forEach((v, vi) => {
      doc.text(v, cx + 4, y + 5, { width: cols[vi].width - 8, ellipsis: true });
      cx += cols[vi].width;
    });
  });

  doc.end();
};
