import { eq, desc } from 'drizzle-orm';
import { db } from '../db/db';
import { tips } from '../db/schema';

export type Tip = {
  id: string;
  message: string;
  category: string;
  isActive: boolean;
  createdAt?: Date | string | null;
  updatedAt?: Date | string | null;
};

export class TipModel {

  static async findAll(): Promise<Tip[]> {
    const rows = await db.select().from(tips).orderBy(desc(tips.createdAt));
    return rows as unknown as Tip[];
  }

  // Only active tips — used by the extension
  static async findActive(): Promise<Tip[]> {
    const rows = await db.select().from(tips)
      .where(eq(tips.isActive, true))
      .orderBy(desc(tips.createdAt));
    return rows as unknown as Tip[];
  }

  static async findById(id: string): Promise<Tip | null> {
    const rows = await db.select().from(tips).where(eq(tips.id, id)).limit(1);
    return rows.length > 0 ? (rows[0] as unknown as Tip) : null;
  }

  static async create(data: { message: string; category: string; isActive?: boolean }): Promise<Tip> {
    const inserted = await db.insert(tips).values({
      message:  data.message,
      category: data.category as any,
      isActive: data.isActive ?? true,
    }).returning();
    return inserted[0] as unknown as Tip;
  }

  static async update(id: string, data: Partial<{ message: string; category: string; isActive: boolean }>): Promise<Tip | null> {
    const updated = await db.update(tips)
      .set({ ...data as any, updatedAt: new Date() })
      .where(eq(tips.id, id))
      .returning();
    return updated.length > 0 ? (updated[0] as unknown as Tip) : null;
  }

  static async delete(id: string): Promise<void> {
    await db.delete(tips).where(eq(tips.id, id));
  }
}