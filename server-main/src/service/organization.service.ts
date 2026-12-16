import { and, desc, eq, getTableColumns, ilike, inArray, isNull, or, sql } from "drizzle-orm";
import { db } from "../db";
import { batches, batchSupervisors, blogs, organizations, quizQuestions, quizzes, supervisors, usersTable } from "../db/schema";

export class StudentNotFoundError extends Error {
  constructor(id: number) {
    super(`Student not found: ${id}`);
    this.name = "StudentNotFoundError";
  }
}

export class BlogNotFoundError extends Error {
  constructor(id: string) {
    super(`Blog not found: ${id}`);
    this.name = "BlogNotFoundError";
  }
}

export const OrganizationService = {
  getAllBlogs: async ({ search, visibility }: { search?: string, visibility?: 'public' | 'private' | 'all' }) => {
    const conditions = [];
    if (search) {
      conditions.push(or(
        ilike(blogs.title, `%${search}%`),
        ilike(blogs.content, `%${search}%`),
        ilike(blogs.excerpt, `%${search}%`),
        ilike(organizations.name, `%${search}%`),
      ));
    }
    if (visibility) {
      if (visibility === 'public') {
        conditions.push(eq(blogs.isPublic, true));
      } else if (visibility === 'private') {
        conditions.push(eq(blogs.isPublic, false));
      }
    }
    try {
      const blogsData = await db
        .select({ ...getTableColumns(blogs) })
        .from(blogs)
        .leftJoin(organizations, eq(blogs.organizationId, organizations.id))
        .where(conditions.length > 0 ? and(...conditions) : undefined)
        .orderBy(desc(blogs.createdAt));
      return blogsData;
    } catch (error) {
      console.error("Failed to get blogs", error);
      throw new Error("Failed to get blogs");
    }
  },
  getAllOrganizations: async ({ search }: { search?: string }) => {
    const conditions = [];

    if (search) {
      conditions.push(or(
        ilike(organizations.username, `%${search}%`),
        ilike(organizations.email, `%${search}%`),
        ilike(organizations.organizationName, `%${search}%`),
        ilike(organizations.website, `%${search}%`),
        ilike(organizations.name, `%${search}%`),
        ilike(organizations.phone, `%${search}%`),
      ));
    }
    try {
      const org = await db
        .select()
        .from(organizations)
        .where(conditions.length > 0 ? and(...conditions) : undefined)
        .orderBy(organizations.joinedDate);
      return org;
    } catch (error) {
      console.error("Failed to get organizations", error);
      throw new Error("Failed to get organizations");
    }
  },
  getOrganizationById: async (id: string) => {
    try {
      const organization = await db
        .select()
        .from(organizations)
        .where(eq(organizations.id, id))
        .limit(1);
      if (organization.length === 0) {
        throw new Error("Organization not found");
      }
      return organization[0];
    } catch (error) {
      console.error("Failed to get organization", error);
      throw new Error("Failed to get organization");
    }
  },
  getOrganizationUsers: async (org_id: string) => {
    try {
      const users = await db
        .select()
        .from(usersTable)
        .where(eq(usersTable.organizationId, org_id));
      return users;
    } catch (error) {
      console.error("Failed to get organization users", error);
      throw new Error("Failed to get organization users");
    }
  },
  getOrganizationUserById: async (org_id: string, user_id: number) => {
    try {
      const user = await db
        .select()
        .from(usersTable)
        .where(
          and(
            eq(usersTable.organizationId, org_id),
            eq(usersTable.user_id, user_id),
          ),
        );
      if (user.length === 0) {
        throw new Error("User not found");
      }
      return user[0];
    } catch (error) {
      console.error("Failed to get organization user", error);
      throw new Error("Failed to get organization user");
    }
  },

  getAllStudents: async ({ search }: { search?: string } = {}) => {
    const conditions = [eq(usersTable.role, "student")];
    if (search?.trim()) {
      const term = `%${search.trim()}%`;
      conditions.push(
        or(
          ilike(usersTable.firstName, term),
          ilike(usersTable.lastName, term),
          ilike(usersTable.email, term),
          ilike(usersTable.username, term),
        )!,
      );
    }
    try {
      const students = await db
        .select({
          user_id: usersTable.user_id,
          firstName: usersTable.firstName,
          lastName: usersTable.lastName,
          email: usersTable.email,
          username: usersTable.username,
          role: usersTable.role,
          organizationId: usersTable.organizationId,
          organizationName: organizations.organizationName,
          batchId: usersTable.batchId,
        })
        .from(usersTable)
        .leftJoin(organizations, eq(usersTable.organizationId, organizations.id))
        .where(and(...conditions))
        .orderBy(usersTable.lastName, usersTable.firstName);
      return students;
    } catch (error) {
      console.error("Failed to get students", error);
      throw new Error("Failed to get students");
    }
  },

  getStudentById: async (user_id: number) => {
    try {
      const rows = await db
        .select({
          user_id: usersTable.user_id,
          firstName: usersTable.firstName,
          lastName: usersTable.lastName,
          email: usersTable.email,
          username: usersTable.username,
          role: usersTable.role,
          organizationId: usersTable.organizationId,
          organizationName: organizations.organizationName,
          batchId: usersTable.batchId,
          batchName: batches.name,
        })
        .from(usersTable)
        .leftJoin(organizations, eq(usersTable.organizationId, organizations.id))
        .leftJoin(batches, eq(usersTable.batchId, batches.id))
        .where(
          and(eq(usersTable.user_id, user_id), eq(usersTable.role, "student")),
        )
        .limit(1);
      if (rows.length === 0) {
        throw new StudentNotFoundError(user_id);
      }
      return rows[0];
    } catch (error) {
      if (error instanceof StudentNotFoundError) {
        throw error;
      }
      console.error("Failed to get student", error);
      throw new Error("Failed to get student");
    }
  },

  getOrganizationStudents: async (org_id: string, search?: string) => {
    const conditions = [
      eq(usersTable.organizationId, org_id),
      eq(usersTable.role, "student"),
    ];
    if (search?.trim()) {
      const term = `%${search.trim()}%`;
      conditions.push(
        or(
          ilike(usersTable.firstName, term),
          ilike(usersTable.lastName, term),
          ilike(usersTable.email, term),
          ilike(usersTable.username, term),
        )!,
      );
    }
    try {
      const students = await db
        .select({
          user_id: usersTable.user_id,
          firstName: usersTable.firstName,
          lastName: usersTable.lastName,
          email: usersTable.email,
          username: usersTable.username,
          batchId: usersTable.batchId,
          batchName: batches.name,
        })
        .from(usersTable)
        .leftJoin(batches, eq(usersTable.batchId, batches.id))
        .where(and(...conditions))
        .orderBy(usersTable.lastName, usersTable.firstName);
      return students;
    } catch (error) {
      console.error("Failed to get organization students", error);
      throw new Error("Failed to get organization students");
    }
  },

  getOrganizationSupervisors: async (org_id: string, search?: string) => {
    const searchConditions = search?.trim()
      ? or(
          ilike(supervisors.firstName, `%${search.trim()}%`),
          ilike(supervisors.lastName, `%${search.trim()}%`),
          ilike(supervisors.email, `%${search.trim()}%`),
        )
      : undefined;

    try {
      const supRows = await db
        .select({
          id: supervisors.id,
          firstName: supervisors.firstName,
          lastName: supervisors.lastName,
          email: supervisors.email,
          phone: supervisors.phone,
          status: supervisors.status,
          createdAt: supervisors.createdAt,
          lastLoginAt: supervisors.lastLoginAt,
        })
        .from(supervisors)
        .where(
          searchConditions
            ? and(eq(supervisors.orgId, org_id), searchConditions)
            : eq(supervisors.orgId, org_id),
        )
        .orderBy(supervisors.lastName, supervisors.firstName);

      if (supRows.length === 0) return [];

      const supIds = supRows.map((s) => s.id);
      const assignmentRows = await db
        .select({
          supervisorId: batchSupervisors.supervisorId,
          batchId: batches.id,
          batchName: batches.name,
          assignedAt: batchSupervisors.assignedAt,
        })
        .from(batchSupervisors)
        .innerJoin(batches, eq(batches.id, batchSupervisors.batchId))
        .where(
          and(
            inArray(batchSupervisors.supervisorId, supIds),
            eq(batches.organizationId, org_id),
          ),
        );

      const batchMap: Record<string, { id: string; name: string; assignedAt: Date }[]> = {};
      for (const row of assignmentRows) {
        if (!batchMap[row.supervisorId]) batchMap[row.supervisorId] = [];
        batchMap[row.supervisorId].push({ id: row.batchId, name: row.batchName, assignedAt: row.assignedAt });
      }

      return supRows.map((s) => ({ ...s, assignedBatches: batchMap[s.id] ?? [] }));
    } catch (error) {
      console.error("Failed to get organization supervisors", error);
      throw new Error("Failed to get organization supervisors");
    }
  },

  getOrganizationBlogs: async (org_id: string) => {
    try {
      const blogsData = await db
        .select({
          id: blogs.id,
          organizationId: blogs.organizationId,
          title: blogs.title,
          content: blogs.content,
          excerpt: blogs.excerpt,
          category: blogs.category,
          author: blogs.author,
          image: blogs.image,
          readCount: blogs.readCount,
          isPublic: blogs.isPublic,
          createdAt: blogs.createdAt,
        })
        .from(blogs)
        .where(eq(blogs.organizationId, org_id));
      return blogsData;
    } catch (error) {
      console.error("Failed to get organization blogs", error);
      throw new Error("Failed to get organization blogs");
    }
  },
  async getBlogById(blog_id: string) {
    const rows = await db
      .select({
        ...getTableColumns(blogs),
        organizationName: sql<string | null>`${organizations.name}`.as("organizationName"),
      })
      .from(blogs)
      .leftJoin(organizations, eq(blogs.organizationId, organizations.id))
      .where(eq(blogs.id, blog_id))
      .limit(1);
    if (rows.length === 0) {
      throw new BlogNotFoundError(blog_id);
    }
    return rows[0];
  },

  async updateBlog(
    blog_id: string,
    partial: Partial<{
      title: string;
      content: string;
      excerpt: string;
      category: string;
      author: string;
      image: string;
      isPublic: boolean;
    }>,
  ) {
    if (Object.keys(partial).length === 0) {
      return OrganizationService.getBlogById(blog_id);
    }
    const updated = await db
      .update(blogs)
      .set(partial)
      .where(eq(blogs.id, blog_id))
      .returning();
    if (updated.length === 0) {
      throw new BlogNotFoundError(blog_id);
    }
    return OrganizationService.getBlogById(blog_id);
  },

  async deleteBlog(blog_id: string) {
    const deleted = await db
      .delete(blogs)
      .where(eq(blogs.id, blog_id))
      .returning({ id: blogs.id });
    if (deleted.length === 0) {
      throw new BlogNotFoundError(blog_id);
    }
  },

  getAdminBlogs: async () => {
    try {
      const blogsData = await db
        .select({ ...getTableColumns(blogs) })
        .from(blogs)
        .where(isNull(blogs.organizationId))
        .orderBy(desc(blogs.createdAt));
      return blogsData;
    } catch (error) {
      console.error("Failed to get admin blogs", error);
      throw new Error("Failed to get admin blogs");
    }
  },

  createBlog: async (data: {
    title: string;
    content: string;
    excerpt: string;
    category: string;
    author: string;
    image: string;
    isPublic: boolean;
    organizationId: string | null;
  }) => {
    try {
      const inserted = await db
        .insert(blogs)
        .values({ ...data, organizationId: data.organizationId ?? null, readCount: 0 })
        .returning();
      return inserted[0];
    } catch (error) {
      console.error("Failed to create blog", error);
      throw new Error("Failed to create blog");
    }
  },

  getOrganizationQuizzes: async (org_id: string) => {
    try {
      const quizzesData = await db
        .select()
        .from(quizzes)
        .where(eq(quizzes.organizationId, org_id));
      return quizzesData;
    } catch (error) {
      console.error("Failed to get organization quizzes", error);
      throw new Error("Failed to get organization quizzes");
    }
  },
  getQuizInQuizzes: async (quizzes_id: string) => {
    try {
      const quizQuestionsData = await db
        .select()
        .from(quizQuestions)
        .where(eq(quizQuestions.quizId, quizzes_id));
      return quizQuestionsData;
    } catch (error) {
      console.error("Failed to get quiz in quizzes", error);
      throw new Error("Failed to get quiz in quizzes");
    }
  },
};
