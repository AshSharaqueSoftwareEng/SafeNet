import { Request, Response } from 'express';
import { BlogModel } from '../../models/blog';
import { QuizModel } from '../../models/quiz';
import { ExtensionUserModel } from '../../models/ex-user';

// GET /api/extension/content?email=user@org.com
export class ExtensionContentController {

  async getContent(req: Request, res: Response): Promise<void> {
    try {
      const { email } = req.query;

      if (!email || typeof email !== 'string') {
        res.status(400).json({ success: false, message: 'email query param is required' });
        return;
      }

      // Find or create the extension user — also resolves their org
      const user = await ExtensionUserModel.findOrCreate(email);

      // If no org found for this domain, return empty content
      if (!user.organizationId) {
        res.json({
          success: true,
          user: { email: user.email, unsafeSitesCount: user.unsafeSitesCount, safeSitesCount: user.safeSitesCount, totalScanned: user.totalScanned },
          organization: null,
          blogs: [],
          quizzes: [],
        });
        return;
      }

      // Fetch 3 recent blogs + 3 recent quizzes for this org in parallel
      const [allBlogs, allQuizzes] = await Promise.all([
        BlogModel.findAll({ organizationId: user.organizationId }),
        QuizModel.findAll({ organizationId: user.organizationId }),
      ]);

      res.json({
        success: true,
        user: {
          email: user.email,
          organizationId: user.organizationId,
          organizationName: user.organizationName,
          unsafeSitesCount: user.unsafeSitesCount,
          safeSitesCount: user.safeSitesCount,
          totalScanned: user.totalScanned,
        },
        organization: {
          id: user.organizationId,
          name: user.organizationName,
        },
        // Return latest 3 of each — enough for the extension popup card
        blogs:   allBlogs.slice(0, 3).map(b => ({ id: b.id, title: b.title, excerpt: b.excerpt, category: b.category, readCount: b.readCount, image: b.image })),
        quizzes: allQuizzes.slice(0, 3).map(q => ({ id: q.id, title: q.title, category: q.category, totalQuestions: q.totalQuestions, attempts: q.attempts })),
      });

    } catch (error: any) {
      console.error('[Extension] getContent error:', error);
      res.status(500).json({ success: false, message: 'Error fetching extension content', error: error.message });
    }
  }

  // POST /api/extension/scan-result
  // Called by the extension when a site is scanned — updates user stats
  async recordScanResult(req: Request, res: Response): Promise<void> {
    try {
      const { email, isSafe } = req.body;
      if (!email) { res.status(400).json({ success: false, message: 'email is required' }); return; }

      if (isSafe) {
        await ExtensionUserModel.incrementSafe(email);
      } else {
        await ExtensionUserModel.incrementUnsafe(email);
      }

      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ success: false, message: 'Error recording scan result', error: error.message });
    }
  }
}