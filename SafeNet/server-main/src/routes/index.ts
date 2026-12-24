
import { Router } from 'express';
import {organizationRouter} from '../routes/organization.route';
import {quizRouter} from './quiz.route';
import {blogRouter} from './blog.route';

const router = Router();

router.use('/organizations', organizationRouter);
router.use('/quizzes', quizRouter);
router.use('/blogs', blogRouter);

router.get('/health', (req, res) => {
  res.json({
    success: true,
    message: 'API is running',
    timestamp: new Date().toISOString()
  });
});

export default router;