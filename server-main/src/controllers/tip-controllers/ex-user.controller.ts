import { Request, Response } from 'express';
import { ExtensionUserModel } from '../../models/ex-user';
import { db } from '../../db/db';
import { threatEvents, extensionUsers, trackingCodes } from '../../db/schema';
import { eq, and, isNotNull } from 'drizzle-orm';

export class ExtensionUserController {

  // POST /api/extension/identify
  // Called when extension installs — registers user + matches org by email domain
  async identify(req: Request, res: Response): Promise<void> {
    try {
      const { email } = req.body;

      if (!email || !email.includes('@')) {
        res.status(400).json({ success: false, message: 'Valid email is required' });
        return;
      }

      const user = await ExtensionUserModel.findOrCreate(email);

      res.status(200).json({
        success: true,
        message: user.createdAt === user.lastSeen ? 'User registered' : 'User found',
        data: user,
      });
    } catch (error: any) {
      console.error('Extension identify error:', error);
      res.status(500).json({ success: false, message: 'Error identifying user', error: error.message });
    }
  }

  // POST /api/extension/track
  // Called every time the extension scans a site
  async track(req: Request, res: Response): Promise<void> {
    try {
      const { email, isThreat, domain, url, score, findings } = req.body;

      if (!email) {
        res.status(400).json({ success: false, message: 'Email is required' });
        return;
      }

      if (isThreat) {
        await ExtensionUserModel.incrementUnsafe(email);
      } else {
        await ExtensionUserModel.incrementSafe(email);
      }

      // Resolve org + batch from extensionUsers / trackingCodes
      const extUser = await db.query.extensionUsers.findFirst({
        where: eq(extensionUsers.email, email),
      });

      // Find the activated tracking code to get batchId
      const tcRow = await db.query.trackingCodes.findFirst({
        where: and(eq(trackingCodes.email, email), isNotNull(trackingCodes.usedAt)),
      });

      // Top finding for summary columns
      const findingsArr: any[] = Array.isArray(findings) ? findings : [];
      const topThreat = findingsArr.find((f) => f.severity === 'high') ?? findingsArr[0] ?? null;

      await db.insert(threatEvents).values({
        email,
        orgId:      extUser?.organizationId ?? null,
        batchId:    tcRow?.batchId ?? null,
        domain:     domain ?? '',
        url:        url ?? null,
        isThreat:   !!isThreat,
        score:      score ?? 0,
        threatType: topThreat?.type ?? (isThreat ? 'THREAT' : null),
        severity:   topThreat?.severity ?? null,
        findings:   findingsArr.length ? findingsArr : null,
      });

      const user = await ExtensionUserModel.getByEmail(email);
      res.status(200).json({ success: true, message: 'Tracked successfully', data: user });
    } catch (error: any) {
      console.error('Extension track error:', error);
      res.status(500).json({ success: false, message: 'Error tracking', error: error.message });
    }
  }

  // GET /api/extension/stats?email=user@example.com
  // Get a single user's stats
  async getStats(req: Request, res: Response): Promise<void> {
    try {
      const { email } = req.query;

      if (!email) {
        res.status(400).json({ success: false, message: 'Email is required' });
        return;
      }

      const user = await ExtensionUserModel.getByEmail(email as string);

      if (!user) {
        res.status(404).json({ success: false, message: 'User not found' });
        return;
      }

      res.status(200).json({ success: true, data: user });
    } catch (error: any) {
      console.error('Extension stats error:', error);
      res.status(500).json({ success: false, message: 'Error fetching stats', error: error.message });
    }
  }

  // GET /api/extension/organization/:organizationId/users
  // Get all extension users belonging to an organization
  async getOrganizationUsers(req: Request, res: Response): Promise<void> {
    try {
      const { organizationId } = req.params;
      const users = await ExtensionUserModel.getByOrganization(organizationId);

      res.status(200).json({
        success: true,
        count: users.length,
        data: users,
      });
    } catch (error: any) {
      console.error('Extension org users error:', error);
      res.status(500).json({ success: false, message: 'Error fetching org users', error: error.message });
    }
  }
}