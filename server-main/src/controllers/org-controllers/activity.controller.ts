import { Request, Response } from 'express';
import { db } from '../../db/db';
import { threatEvents, extensionUsers, usersTable, trackingCodes, batches } from '../../db/schema';
import { eq, and, desc, gte, count, sql } from 'drizzle-orm';
import { sendError, sendSuccess } from '../../utils';
import { AuthenticatedRequest } from '../../middlewares';

// ── GET /api/activity/:orgId/feed?limit=50&offset=0&threat=true ──────────────
export const getFeed = async (req: AuthenticatedRequest, res: Response) => {
  const { orgId } = req.params;
  const limit  = Math.min(parseInt(req.query.limit  as string) || 50, 200);
  const offset = parseInt(req.query.offset as string) || 0;
  const onlyThreats = req.query.threat === 'true';

  try {
    const where = onlyThreats
      ? and(eq(threatEvents.orgId, orgId), eq(threatEvents.isThreat, true))
      : eq(threatEvents.orgId, orgId);

    const events = await db
      .select()
      .from(threatEvents)
      .where(where)
      .orderBy(desc(threatEvents.createdAt))
      .limit(limit)
      .offset(offset);

    // Enrich with student name from usersTable via email
    const emails = [...new Set(events.map((e) => e.email))];
    const students = emails.length
      ? await db.select({ email: usersTable.email, firstName: usersTable.firstName, lastName: usersTable.lastName })
          .from(usersTable)
          .where(sql`${usersTable.email} = ANY(ARRAY[${sql.join(emails.map((e) => sql`${e}`), sql`, `)}])`)
      : [];
    const nameMap = new Map(students.map((s) => [s.email, `${s.firstName} ${s.lastName}`]));

    const enriched = events.map((e) => ({
      ...e,
      studentName: nameMap.get(e.email) ?? e.email,
    }));

    // Summary stats for this org
    const [totalRow] = await db.select({ total: count() }).from(threatEvents).where(eq(threatEvents.orgId, orgId));
    const [threatRow] = await db.select({ total: count() }).from(threatEvents).where(and(eq(threatEvents.orgId, orgId), eq(threatEvents.isThreat, true)));
    const [safeRow]   = await db.select({ total: count() }).from(threatEvents).where(and(eq(threatEvents.orgId, orgId), eq(threatEvents.isThreat, false)));

    // Last 24h threats
    const since24h = new Date(Date.now() - 86400000);
    const [recentRow] = await db.select({ total: count() }).from(threatEvents)
      .where(and(eq(threatEvents.orgId, orgId), eq(threatEvents.isThreat, true), gte(threatEvents.createdAt, since24h)));

    return sendSuccess(res, {
      data: {
        events: enriched,
        meta: {
          total:   totalRow.total,
          threats: threatRow.total,
          safe:    safeRow.total,
          last24h: recentRow.total,
          limit,
          offset,
        },
      },
    });
  } catch (error) {
    console.error('getFeed error:', error);
    return sendError(res, { message: 'Failed to load feed', statusCode: 500 });
  }
};

// ── GET /api/activity/:orgId/student/:email ──────────────────────────────────
export const getStudentDetail = async (req: AuthenticatedRequest, res: Response) => {
  const { orgId, email } = req.params;

  try {
    // Profile
    const student = await db.query.usersTable.findFirst({ where: eq(usersTable.email, email) });
    const extUser = await db.query.extensionUsers.findFirst({ where: eq(extensionUsers.email, email) });
    const tcRow   = await db.query.trackingCodes.findFirst({
      where: and(eq(trackingCodes.email, email), eq(trackingCodes.orgId, orgId)),
    });
    const batch = tcRow?.batchId
      ? await db.query.batches.findFirst({ where: eq(batches.id, tcRow.batchId) })
      : null;

    // Recent events (last 100)
    const events = await db
      .select()
      .from(threatEvents)
      .where(and(eq(threatEvents.orgId, orgId), eq(threatEvents.email, email)))
      .orderBy(desc(threatEvents.createdAt))
      .limit(100);

    // Stats
    const totalScanned = events.length;
    const threatCount  = events.filter((e) => e.isThreat).length;
    const safeCount    = events.filter((e) => !e.isThreat).length;

    // Top threat types
    const typeCounts: Record<string, number> = {};
    events.filter((e) => e.isThreat && e.threatType).forEach((e) => {
      typeCounts[e.threatType!] = (typeCounts[e.threatType!] || 0) + 1;
    });
    const topThreatTypes = Object.entries(typeCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([type, count]) => ({ type, count }));

    // Most visited risky domains
    const domainCounts: Record<string, number> = {};
    events.filter((e) => e.isThreat).forEach((e) => {
      domainCounts[e.domain] = (domainCounts[e.domain] || 0) + 1;
    });
    const topDomains = Object.entries(domainCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([domain, count]) => ({ domain, count }));

    return sendSuccess(res, {
      data: {
        profile: {
          email,
          firstName:  student?.firstName ?? null,
          lastName:   student?.lastName  ?? null,
          batchName:  batch?.name ?? null,
          activatedAt: tcRow?.usedAt ?? null,
          lastSeen:   extUser?.lastSeen ?? null,
        },
        stats: { totalScanned, threatCount, safeCount },
        topThreatTypes,
        topDomains,
        recentEvents: events.slice(0, 30),
      },
    });
  } catch (error) {
    console.error('getStudentDetail error:', error);
    return sendError(res, { message: 'Failed to load student detail', statusCode: 500 });
  }
};
