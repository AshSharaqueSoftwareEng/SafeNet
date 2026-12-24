import { eq, ilike, and, sum, count } from 'drizzle-orm';
import { db } from '../db/db';
import { organizations, quizzes, blogs } from '../db/schema';
import { Organization, QueryFilters } from '../types/organization';

export class OrganizationModel {

static async create(data: Omit<Organization, 'id' | 'joinedDate' | 'createdAt' | 'updatedAt'>): Promise<Organization> {
  const inserted = await db
    .insert(organizations)
    .values({
      username: data.username,
      email: data.email,
      hash: data.hash ?? '',
      organizationName: data.organizationName,
      organizationType: data.organizationType,
      website: data.website,
      contactNumber: data.contactNumber,
      name: data.name,
      theme: data.theme,
      phone: data.phone,
      foundedDate: data.foundedDate,
      joinedDate: new Date().toISOString().split('T')[0],
      status: data.status ?? 'Active',
      details: data.details,
      coreFocus1: data.coreFocus1,
      coreFocus2: data.coreFocus2,
      coreFocus3: data.coreFocus3,
    })
    .returning();

  const { hash: _, ...result } = inserted[0];
  return result as unknown as Organization;
}
  static async findAll(filters: QueryFilters = {}): Promise<Organization[]> {
    const conditions = [];

    if (filters.status) {
      conditions.push(eq(organizations.status, filters.status as any));
    }

    if (filters.search) {
      conditions.push(ilike(organizations.name, `%${filters.search}%`));
    }

    const result = await db
      .select()
      .from(organizations)
      .where(conditions.length > 0 ? and(...conditions) : undefined)
      .orderBy(organizations.joinedDate);

    return result as unknown as Organization[];
  }

  static async findById(id: string): Promise<Organization | null> {
    const result = await db
      .select()
      .from(organizations)
      .where(eq(organizations.id, id))
      .limit(1);

    return result.length > 0 ? (result[0] as unknown as Organization) : null;
  }

  static async update(id: string, data: Partial<Organization>): Promise<Organization | null> {
    const updated = await db
      .update(organizations)
      .set({
        ...data,
        updatedAt: new Date(),
      })
      .where(eq(organizations.id, id))
      .returning();

    return updated.length > 0 ? (updated[0] as unknown as Organization) : null;
  }

  static async delete(id: string): Promise<boolean> {
    // Quizzes and blogs are deleted automatically via onDelete: 'cascade'
    // defined in the schema foreign keys
    await db
      .delete(organizations)
      .where(eq(organizations.id, id));

    return true;
  }

  static async getStats(organizationId: string): Promise<{
    quizCount: number;
    blogCount: number;
    totalAttempts: number;
    totalReads: number;
  }> {
    // Run quiz stats and blog stats in parallel
    const [quizStats, blogStats] = await Promise.all([
      db
        .select({
          quizCount: count(quizzes.id),
          totalAttempts: sum(quizzes.attempts),
        })
        .from(quizzes)
        .where(eq(quizzes.organizationId, organizationId)),

      db
        .select({
          blogCount: count(blogs.id),
          totalReads: sum(blogs.readCount),
        })
        .from(blogs)
        .where(eq(blogs.organizationId, organizationId)),
    ]);

    return {
      quizCount:     Number(quizStats[0].quizCount)     || 0,
      blogCount:     Number(blogStats[0].blogCount)     || 0,
      totalAttempts: Number(quizStats[0].totalAttempts) || 0,
      totalReads:    Number(blogStats[0].totalReads)    || 0,
    };
  }
}