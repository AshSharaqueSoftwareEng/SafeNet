import { db } from "../db/db";
import { knowledgeBase } from "../db/schema";
import { eq, ilike, and, or, desc, sql } from "drizzle-orm";
import type { KnowledgeBase } from "../db/schema";

// Columns returned to the client — vector excluded (large, internal only)
const cols = {
  id: knowledgeBase.id,
  title: knowledgeBase.title,
  content: knowledgeBase.content,
  category: knowledgeBase.category,
  tags: knowledgeBase.tags,
  viewCount: knowledgeBase.viewCount,
  createdAt: knowledgeBase.createdAt,
  updatedAt: knowledgeBase.updatedAt,
};

export type KnowledgeBaseRow = Omit<KnowledgeBase, "vector">;

export class KnowledgeBaseModel {
  static async findAll(filters?: { category?: string; search?: string }): Promise<KnowledgeBaseRow[]> {
    const conditions = [];
    if (filters?.category) conditions.push(eq(knowledgeBase.category, filters.category));
    if (filters?.search) {
      conditions.push(or(
        ilike(knowledgeBase.title, `%${filters.search}%`),
        ilike(knowledgeBase.content, `%${filters.search}%`),
      ));
    }
    return db
      .select(cols)
      .from(knowledgeBase)
      .where(conditions.length > 0 ? and(...conditions) : undefined)
      .orderBy(desc(knowledgeBase.createdAt));
  }

  static async findById(id: string): Promise<KnowledgeBaseRow | null> {
    const rows = await db.select(cols).from(knowledgeBase).where(eq(knowledgeBase.id, id)).limit(1);
    return rows[0] ?? null;
  }

  static async create(data: {
    title: string;
    content: string;
    category: string;
    tags?: string[];
    vector?: number[];
  }): Promise<KnowledgeBaseRow> {
    const inserted = await db
      .insert(knowledgeBase)
      .values({
        title: data.title,
        content: data.content,
        category: data.category,
        tags: data.tags ?? [],
        vector: data.vector,
      })
      .returning(cols);
    return inserted[0];
  }

  static async update(
    id: string,
    data: Partial<{ title: string; content: string; category: string; tags: string[]; vector: number[] }>,
  ): Promise<KnowledgeBaseRow | null> {
    const updated = await db
      .update(knowledgeBase)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(knowledgeBase.id, id))
      .returning(cols);
    return updated[0] ?? null;
  }

  static async delete(id: string): Promise<boolean> {
    const deleted = await db.delete(knowledgeBase).where(eq(knowledgeBase.id, id)).returning({ id: knowledgeBase.id });
    return deleted.length > 0;
  }

  static async incrementViewCount(id: string): Promise<void> {
    await db
      .update(knowledgeBase)
      .set({ viewCount: sql`${knowledgeBase.viewCount} + 1` })
      .where(eq(knowledgeBase.id, id));
  }
}
