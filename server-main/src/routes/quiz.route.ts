import { Router } from 'express';
import { QuizController } from '../controllers/org-controllers/quiz.controller';

const router = Router();
const quizController = new QuizController();

// Multi-question quiz creation (must be before /:id to avoid route conflict)
router.post('/with-questions', (req, res) => quizController.createWithQuestions(req, res));

// Create quiz tied to an org (legacy single-question)
router.post('/organizations/:organizationId/quizzes', (req, res) => quizController.create(req, res));

// Create public quiz — organizationId optional (legacy single-question)
router.post('/', (req, res) => quizController.createPublic(req, res));

router.get('/', (req, res) => quizController.getAll(req, res));
router.get('/most-attempted', (req, res) => quizController.getMostAttempted(req, res));
router.get('/:id', (req, res) => quizController.getById(req, res));
router.delete('/:id', (req, res) => quizController.delete(req, res));

export { router as quizRouter };
