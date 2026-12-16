import { Router } from 'express';
import { BlogController } from '../controllers/org-controllers/blog.controller';
import { useGuard } from '../middlewares/guard';
import { db } from '../db/db';
import { blogReads } from '../db/schema';
import { and, eq } from 'drizzle-orm';
import { sendSuccess } from '../utils';

const router = Router();
const blogController = new BlogController();

// Create blog tied to an org
router.post('/organizations/:organizationId/blogs', (req, res) => blogController.create(req, res));

// Create public/org blog (organizationId optional in body)
router.post('/', (req, res) => blogController.createPublic(req, res));

// Public reader — only accessible if blog.isPublic === true
// IMPORTANT: /public/:id must come BEFORE /:id or Express matches /:id first
router.get('/public/:id', (req, res) => blogController.getPublicById(req, res));

router.get('/', (req, res) => blogController.getAll(req, res));
router.get('/most-read', (req, res) => blogController.getMostRead(req, res));
// Student-facing list: public blogs + the student's own org private blogs.
// Must be declared BEFORE /:id so "accessible" is not matched as an id.
router.get('/accessible', (req, res) => blogController.getAccessibleForStudent(req, res));
router.get('/:id', (req, res) => blogController.getById(req, res));
router.delete('/:id', (req, res) => blogController.delete(req, res));

// Record that a student read a blog (called client-side after ≥30s on page).
// Idempotent — duplicate rows are silently ignored.
router.post('/:id/read', useGuard, async (req: any, res) => {
  const blogId = req.params.id;
  const effectiveRole = req.user?.effectiveRole;
  if (effectiveRole === 'organization') {
    return res.status(403).json({ success: false, message: 'Only students can record blog reads' });
  }
  const studentId: number = req.user?.id;
  if (!studentId) return res.status(401).json({ success: false, message: 'Unauthenticated' });

  const existing = await db.query.blogReads.findFirst({
    where: and(eq(blogReads.studentId, studentId), eq(blogReads.blogId, blogId)),
  });
  if (!existing) {
    await db.insert(blogReads).values({ studentId, blogId });
  }
  return sendSuccess(res, { message: 'Read recorded' });
});

export { router as blogRouter };