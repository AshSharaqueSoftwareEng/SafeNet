import { eq, and, or, desc, ilike, sql, isNull } from 'drizzle-orm';
import { db } from '../db/db';
import { blogs, organizations } from '../db/schema';
import { Blog, QueryFilters } from '../types/organization';


type BlogRow = {
  id: string;
  title: string;
  content: string;
  excerpt: string;
  category: string;
  author: string;
  image: string | null;
  readCount: number | null;
  isPublic: boolean;
  createdAt: Date | null;
  organizationId:   string | null;
  organizationName: string | null;
};

function rowToBlog(row: BlogRow): Blog {
  return {
    ...row,
    organizationId:   row.organizationId   ?? '',
    organizationName: row.organizationName ?? null,
  } as unknown as Blog;
}

const blogOrgCols = {
  id:        blogs.id,
  title:     blogs.title,
  content:   blogs.content,
  excerpt:   blogs.excerpt,
  category:  blogs.category,
  author:    blogs.author,
  image:     blogs.image,
  readCount: blogs.readCount,
  isPublic:  blogs.isPublic,
  createdAt: blogs.createdAt,
  organizationId:   sql<string>`"organizations"."id"`.as('organizationId'),
  organizationName: sql<string>`"organizations"."name"`.as('organizationName'),
};

const blogOnlyCols = {
  id:        blogs.id,
  title:     blogs.title,
  content:   blogs.content,
  excerpt:   blogs.excerpt,
  category:  blogs.category,
  author:    blogs.author,
  image:     blogs.image,
  readCount: blogs.readCount,
  isPublic:  blogs.isPublic,
  createdAt: blogs.createdAt,
};

const toMs = (v: string | Date | undefined | null) => v ? new Date(v).getTime() : 0;

export class BlogModel {

  static async create(
    organizationId: string,
    data: Omit<Blog, 'id' | 'organizationId' | 'organizationName' | 'readCount' | 'createdAt'>
  ): Promise<Blog> {
    const inserted = await db
      .insert(blogs)
      .values({ organizationId, ...data as any, readCount: 0, isPublic: (data as any).isPublic ?? false })
      .returning();
    const org = await db
      .select({ id: organizations.id, name: organizations.name })
      .from(organizations).where(eq(organizations.id, organizationId)).limit(1);
    return rowToBlog({ ...inserted[0], organizationId, organizationName: org[0]?.name ?? null } as BlogRow);
  }

  static async createPublic(data: {
    title: string; content: string; excerpt: string;
    category: string; author: string; image: string;
    isPublic: boolean;
    organizationId: string | null;
  }): Promise<Blog> {
    const inserted = await db
      .insert(blogs)
      .values({
        organizationId: data.organizationId ?? null,
        title:     data.title,
        content:   data.content,
        excerpt:   data.excerpt,
        category:  data.category,
        author:    data.author,
        image:     data.image,
        isPublic:  data.isPublic,
        readCount: 0,
      })
      .returning();

    let orgName: string | null = null;
    if (data.organizationId) {
      const org = await db.select({ name: organizations.name })
        .from(organizations).where(eq(organizations.id, data.organizationId)).limit(1);
      orgName = org[0]?.name ?? null;
    }
    return rowToBlog({ ...inserted[0], organizationId: data.organizationId, organizationName: orgName } as BlogRow);
  }

  static async findAll(filters: QueryFilters & { search?: string } = {}): Promise<Blog[]> {
    const conditions: any[] = [];
    if (filters.organizationId) conditions.push(eq(blogs.organizationId, filters.organizationId));
    if (filters.category)       conditions.push(eq(blogs.category, filters.category));
    if (filters.search)         conditions.push(ilike(blogs.title, `%${filters.search}%`));

    const withOrg = await db
      .select(blogOrgCols)
      .from(blogs)
      .leftJoin(organizations, eq(blogs.organizationId, organizations.id))
      .where(conditions.length > 0 ? and(...conditions) : undefined)
      .orderBy(desc(blogs.createdAt));

    // leftJoin already includes blogs with no org (organizationId = null)
    // so no separate noOrg query needed
    return withOrg.map(r => rowToBlog(r as unknown as BlogRow));
  }

  /**
   * Blogs a student is allowed to read:
   *   - every public blog (isPublic = true), regardless of organization
   *   - private blogs (isPublic = false) ONLY when they belong to the student's own organization
   * A student with no organization (organizationId = null) therefore sees public blogs only.
   */
  static async findAccessibleForStudent(
    organizationId: string | null,
    filters: { category?: string; search?: string } = {},
  ): Promise<Blog[]> {
    // Accessibility rule
    const accessCondition = organizationId
      ? or(eq(blogs.isPublic, true), eq(blogs.organizationId, organizationId))
      : eq(blogs.isPublic, true);

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const conditions: any[] = [accessCondition];
    if (filters.category) conditions.push(eq(blogs.category, filters.category));
    if (filters.search)   conditions.push(ilike(blogs.title, `%${filters.search}%`));

    const rows = await db
      .select(blogOrgCols)
      .from(blogs)
      .leftJoin(organizations, eq(blogs.organizationId, organizations.id))
      .where(and(...conditions))
      .orderBy(desc(blogs.createdAt));

    return rows.map(r => rowToBlog(r as unknown as BlogRow));
  }

  static async findByIdPublic(id: string): Promise<Blog | null> {
    const rows = await db.select(blogOrgCols).from(blogs)
      .leftJoin(organizations, eq(blogs.organizationId, organizations.id))
      .where(and(eq(blogs.id, id), eq(blogs.isPublic, true)))
      .limit(1);
    if (rows.length === 0) return null;
    return rowToBlog(rows[0] as unknown as BlogRow);
  }

  static async findById(id: string): Promise<Blog | null> {
    const rows = await db.select(blogOrgCols).from(blogs)
      .leftJoin(organizations, eq(blogs.organizationId, organizations.id))
      .where(eq(blogs.id, id)).limit(1);
    if (rows.length === 0) return null;
    return rowToBlog(rows[0] as unknown as BlogRow);
  }

  static async incrementReadCount(id: string): Promise<void> {
    await db.update(blogs).set({ readCount: sql`${blogs.readCount} + 1` }).where(eq(blogs.id, id));
  }

  static async delete(id: string): Promise<boolean> {
    await db.delete(blogs).where(eq(blogs.id, id));
    return true;
  }

  static async getMostRead(limit = 5): Promise<Blog[]> {
    // leftJoin so blogs with no org (public-only) are included in results
    const rows = await db.select(blogOrgCols).from(blogs)
      .leftJoin(organizations, eq(blogs.organizationId, organizations.id))
      .orderBy(desc(blogs.readCount))
      .limit(limit);
    return rows.map(r => rowToBlog(r as unknown as BlogRow));
  }
}