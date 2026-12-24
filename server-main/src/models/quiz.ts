import { eq, and, desc, sql, isNull } from 'drizzle-orm';
import { db } from '../db/db';
import { quizzes, quizQuestions, organizations } from '../db/schema';
import { Quiz, QuizQuestion, QueryFilters } from '../types/organization';

type QuizRow = {
  id: string;
  title: string;
  description: string | null;
  category: string;
  totalQuestions: number | null;
  attempts: number | null;
  createdAt: Date | null;
  organizationId: string | null;
  organizationName: string | null;
};

function rowToQuiz(row: QuizRow, questions?: QuizQuestion[]): Quiz {
  return {
    id: row.id,
    organizationId: row.organizationId ?? '',
    organizationName: row.organizationName ?? undefined,
    title: row.title,
    description: row.description ?? undefined,
    category: row.category,
    totalQuestions: row.totalQuestions ?? 0,
    attempts: row.attempts ?? 0,
    questions,
    createdAt: row.createdAt ?? new Date(),
  };
}

const quizOrgCols = {
  id: quizzes.id, title: quizzes.title, description: quizzes.description,
  category: quizzes.category, totalQuestions: quizzes.totalQuestions,
  attempts: quizzes.attempts, createdAt: quizzes.createdAt,
  organizationId:   organizations.id,
  organizationName: organizations.name,
};

const quizOnlyCols = {
  id: quizzes.id, title: quizzes.title, description: quizzes.description,
  category: quizzes.category, totalQuestions: quizzes.totalQuestions,
  attempts: quizzes.attempts, createdAt: quizzes.createdAt,
};

async function fetchQuestions(quizId: string): Promise<QuizQuestion[]> {
  const rows = await db.select().from(quizQuestions)
    .where(eq(quizQuestions.quizId, quizId))
    .orderBy(quizQuestions.order);

  return rows.map(q => ({
    id: q.id,
    quizId: q.quizId,
    question: q.question,
    options: q.options,
    correctAnswer: q.correctAnswer,
    difficulty: q.difficulty as 'Easy' | 'Medium' | 'Hard',
    order: q.order,
    createdAt: q.createdAt ?? undefined,
  }));
}

export class QuizModel {

  // Legacy: create quiz tied to an org with a single question
  static async create(organizationId: string, data: {
    question: string; options: string[]; correctAnswer: number;
    category: string; difficulty: string;
  }): Promise<Quiz> {
    const inserted = await db.insert(quizzes).values({
      organizationId,
      title: data.question.slice(0, 100),
      category: data.category,
      totalQuestions: 1,
      attempts: 0,
    }).returning();
    const quiz = inserted[0];

    await db.insert(quizQuestions).values({
      quizId: quiz.id,
      question: data.question,
      options: data.options,
      correctAnswer: data.correctAnswer,
      difficulty: data.difficulty as any,
      order: 1,
    });

    const org = await db.select({ name: organizations.name })
      .from(organizations).where(eq(organizations.id, organizationId)).limit(1);

    return rowToQuiz({ ...quiz, organizationId, organizationName: org[0]?.name ?? null });
  }

  // Legacy: create public quiz with a single question, organizationId optional
  static async createPublic(data: {
    question: string; options: string[]; correctAnswer: number;
    category: string; difficulty: string; organizationId: string | null;
  }): Promise<Quiz> {
    const inserted = await db.insert(quizzes).values({
      organizationId: data.organizationId ?? null,
      title: data.question.slice(0, 100),
      category: data.category,
      totalQuestions: 1,
      attempts: 0,
    }).returning();
    const quiz = inserted[0];

    await db.insert(quizQuestions).values({
      quizId: quiz.id,
      question: data.question,
      options: data.options,
      correctAnswer: data.correctAnswer,
      difficulty: data.difficulty as any,
      order: 1,
    });

    let orgName: string | null = null;
    if (data.organizationId) {
      const org = await db.select({ name: organizations.name })
        .from(organizations).where(eq(organizations.id, data.organizationId)).limit(1);
      orgName = org[0]?.name ?? null;
    }

    return rowToQuiz({ ...quiz, organizationId: data.organizationId, organizationName: orgName });
  }

  // Create a quiz with multiple questions
  static async createWithQuestions(data: {
    title: string;
    description?: string;
    category: string;
    organizationId?: string | null;
    questions: Array<{
      question: string; options: string[]; correctAnswer: number;
      difficulty: string; order: number;
    }>;
  }): Promise<Quiz> {
    const inserted = await db.insert(quizzes).values({
      organizationId: data.organizationId ?? null,
      title: data.title,
      description: data.description ?? null,
      category: data.category,
      totalQuestions: data.questions.length,
      attempts: 0,
    }).returning();
    const quiz = inserted[0];

    if (data.questions.length > 0) {
      await db.insert(quizQuestions).values(
        data.questions.map(q => ({
          quizId: quiz.id,
          question: q.question,
          options: q.options,
          correctAnswer: q.correctAnswer,
          difficulty: q.difficulty as any,
          order: q.order,
        }))
      );
    }

    let orgName: string | null = null;
    if (data.organizationId) {
      const org = await db.select({ name: organizations.name })
        .from(organizations).where(eq(organizations.id, data.organizationId)).limit(1);
      orgName = org[0]?.name ?? null;
    }

    return rowToQuiz(
      { ...quiz, organizationId: data.organizationId ?? null, organizationName: orgName },
      await fetchQuestions(quiz.id)
    );
  }

  static async findAll(filters: QueryFilters = {}): Promise<Quiz[]> {
    const conditions: any[] = [];
    if (filters.organizationId) conditions.push(eq(quizzes.organizationId, filters.organizationId));

    const withOrg = await db.select(quizOrgCols).from(quizzes)
      .innerJoin(organizations, eq(quizzes.organizationId, organizations.id))
      .where(conditions.length > 0 ? and(...conditions) : undefined)
      .orderBy(desc(quizzes.createdAt));

    let noOrg: Quiz[] = [];
    if (!filters.organizationId) {
      const rows = await db.select(quizOnlyCols).from(quizzes)
        .where(isNull(quizzes.organizationId))
        .orderBy(desc(quizzes.createdAt));
      noOrg = rows.map(r => rowToQuiz({ ...r, organizationId: null, organizationName: null }));
    }

    const orgQuizzes = withOrg.map(r => rowToQuiz(r as QuizRow));
    const toMs = (v: string | Date | null | undefined): number => v ? new Date(v as any).getTime() : 0;
    return [...orgQuizzes, ...noOrg].sort((a, b) => toMs(b.createdAt as any) - toMs(a.createdAt as any));
  }

  static async findById(id: string): Promise<Quiz | null> {
    const withOrg = await db.select(quizOrgCols).from(quizzes)
      .innerJoin(organizations, eq(quizzes.organizationId, organizations.id))
      .where(eq(quizzes.id, id)).limit(1);

    let quizRow: QuizRow | null = null;
    if (withOrg.length > 0) {
      quizRow = withOrg[0] as QuizRow;
    } else {
      const noOrg = await db.select(quizOnlyCols).from(quizzes).where(eq(quizzes.id, id)).limit(1);
      if (noOrg.length === 0) return null;
      quizRow = { ...noOrg[0], organizationId: null, organizationName: null };
    }

    return rowToQuiz(quizRow, await fetchQuestions(id));
  }

  static async incrementAttempts(id: string): Promise<void> {
    await db.update(quizzes).set({ attempts: sql`${quizzes.attempts} + 1` }).where(eq(quizzes.id, id));
  }

  static async delete(id: string): Promise<boolean> {
    await db.delete(quizzes).where(eq(quizzes.id, id));
    return true;
  }

  static async getMostAttempted(limit = 5): Promise<Quiz[]> {
    const withOrg = await db.select(quizOrgCols).from(quizzes)
      .innerJoin(organizations, eq(quizzes.organizationId, organizations.id))
      .orderBy(desc(quizzes.attempts)).limit(limit);

    const noOrg = await db.select(quizOnlyCols).from(quizzes)
      .where(isNull(quizzes.organizationId))
      .orderBy(desc(quizzes.attempts)).limit(limit);

    return [
      ...withOrg.map(r => rowToQuiz(r as QuizRow)),
      ...noOrg.map(r => rowToQuiz({ ...r, organizationId: null, organizationName: null })),
    ].sort((a, b) => (b.attempts ?? 0) - (a.attempts ?? 0)).slice(0, limit);
  }
}
