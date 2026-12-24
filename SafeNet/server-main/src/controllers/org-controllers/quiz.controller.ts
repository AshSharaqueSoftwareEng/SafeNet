import { Request, Response } from 'express';
import { QuizModel } from '../../models/quiz';
import { ApiResponse, Quiz } from '../../types/organization';

export class QuizController {

  // POST /api/quiz/organizations/:organizationId/quizzes  (legacy single-question)
  async create(req: Request, res: Response): Promise<void> {
    try {
      const { organizationId } = req.params;
      const { question, options, correctAnswer, category, difficulty } = req.body;

      if (!question || !options || correctAnswer === undefined || !category || !difficulty) {
        res.status(400).json({ success: false, message: 'All fields are required' } as ApiResponse<null>);
        return;
      }
      if (!Array.isArray(options) || options.length < 2) {
        res.status(400).json({ success: false, message: 'Options must be an array with at least 2 items' } as ApiResponse<null>);
        return;
      }

      const quiz = await QuizModel.create(organizationId, { question, options, correctAnswer, category, difficulty });
      res.status(201).json({ success: true, message: 'Quiz created successfully', data: quiz } as ApiResponse<Quiz>);
    } catch (error: any) {
      console.error('Create quiz error:', error);
      res.status(500).json({ success: false, message: 'Error creating quiz', error: error.message } as ApiResponse<null>);
    }
  }

  // POST /api/quiz  (legacy single-question, organizationId optional)
  async createPublic(req: Request, res: Response): Promise<void> {
    try {
      const { question, options, correctAnswer, category, difficulty, organizationId } = req.body;

      if (!question || !options || correctAnswer === undefined || !category || !difficulty) {
        res.status(400).json({ success: false, message: 'All fields are required' } as ApiResponse<null>);
        return;
      }
      if (!Array.isArray(options) || options.length < 2) {
        res.status(400).json({ success: false, message: 'Options must be an array with at least 2 items' } as ApiResponse<null>);
        return;
      }

      const quiz = await QuizModel.createPublic({
        question, options, correctAnswer, category, difficulty,
        organizationId: organizationId || null,
      });

      res.status(201).json({ success: true, message: 'Quiz created successfully', data: quiz } as ApiResponse<Quiz>);
    } catch (error: any) {
      console.error('Create public quiz error:', error);
      res.status(500).json({ success: false, message: 'Error creating quiz', error: error.message } as ApiResponse<null>);
    }
  }

  // POST /api/quiz/with-questions  (multi-question quiz)
  async createWithQuestions(req: Request, res: Response): Promise<void> {
    try {
      const { title, description, category, organizationId, questions } = req.body;

      if (!title?.trim()) {
        res.status(400).json({ success: false, message: 'Quiz title is required' } as ApiResponse<null>);
        return;
      }
      if (!Array.isArray(questions) || questions.length === 0) {
        res.status(400).json({ success: false, message: 'At least one question is required' } as ApiResponse<null>);
        return;
      }

      for (const q of questions) {
        if (!q.question?.trim() || !Array.isArray(q.options) || q.options.length < 2 || q.correctAnswer === undefined || !q.difficulty) {
          res.status(400).json({ success: false, message: 'Each question must have text, at least 2 options, a correct answer index, and a difficulty' } as ApiResponse<null>);
          return;
        }
      }

      const quiz = await QuizModel.createWithQuestions({
        title: title.trim(),
        description: description?.trim() || undefined,
        category: category?.trim() || 'General',
        organizationId: organizationId || null,
        questions,
      });

      res.status(201).json({ success: true, message: 'Quiz created successfully', data: quiz } as ApiResponse<Quiz>);
    } catch (error: any) {
      console.error('Create quiz with questions error:', error);
      res.status(500).json({ success: false, message: 'Error creating quiz', error: error.message } as ApiResponse<null>);
    }
  }

  async getAll(req: Request, res: Response): Promise<void> {
    try {
      const { organizationId, difficulty, category, page = '1', limit = '10' } = req.query;
      const allQuizzes = await QuizModel.findAll({
        organizationId: organizationId as string,
        difficulty: difficulty as 'Easy' | 'Medium' | 'Hard',
        category: category as string,
      });

      const pageNum  = parseInt(page as string);
      const limitNum = parseInt(limit as string);
      const paginated = allQuizzes.slice((pageNum - 1) * limitNum, pageNum * limitNum);

      res.json({ success: true, count: allQuizzes.length, page: pageNum, totalPages: Math.ceil(allQuizzes.length / limitNum), data: paginated } as ApiResponse<Quiz[]>);
    } catch (error: any) {
      res.status(500).json({ success: false, message: 'Error fetching quizzes', error: error.message } as ApiResponse<null>);
    }
  }

  async getById(req: Request, res: Response): Promise<void> {
    try {
      const quiz = await QuizModel.findById(req.params.id);
      if (!quiz) { res.status(404).json({ success: false, message: 'Quiz not found' } as ApiResponse<null>); return; }
      await QuizModel.incrementAttempts(req.params.id);
      res.json({ success: true, data: quiz } as ApiResponse<Quiz>);
    } catch (error: any) {
      res.status(500).json({ success: false, message: 'Error fetching quiz', error: error.message } as ApiResponse<null>);
    }
  }

  async delete(req: Request, res: Response): Promise<void> {
    try {
      await QuizModel.delete(req.params.id);
      res.json({ success: true, message: 'Quiz deleted successfully' } as ApiResponse<null>);
    } catch (error: any) {
      res.status(500).json({ success: false, message: 'Error deleting quiz', error: error.message } as ApiResponse<null>);
    }
  }

  async getMostAttempted(req: Request, res: Response): Promise<void> {
    try {
      const { limit = '5' } = req.query;
      const quizzes = await QuizModel.getMostAttempted(parseInt(limit as string));
      res.json({ success: true, count: quizzes.length, data: quizzes } as ApiResponse<Quiz[]>);
    } catch (error: any) {
      res.status(500).json({ success: false, message: 'Error fetching most attempted quizzes', error: error.message } as ApiResponse<null>);
    }
  }
}
