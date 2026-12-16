import { Router } from 'express';
import { useGuard } from '../middlewares';
import { getFeed, getStudentDetail } from '../controllers/org-controllers/activity.controller';

const router = Router();

router.get('/:orgId/feed',             useGuard, (req, res) => getFeed(req as any, res));
router.get('/:orgId/student/:email',   useGuard, (req, res) => getStudentDetail(req as any, res));

export { router as activityRouter };
