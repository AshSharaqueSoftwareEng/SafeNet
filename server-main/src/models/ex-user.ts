import { eq, sql } from 'drizzle-orm';
import { db } from '../db/db';
import { extensionUsers, organizations } from '../db/schema';

export interface ExtensionUser {
  id: string;
  email: string;
  organizationId: string | null;
  organizationName: string | null;
  unsafeSitesCount: number;
  safeSitesCount: number;
  totalScanned: number;
  lastSeen: string;
  createdAt: string;
}

// Helper — converts a DB row to the ExtensionUser interface shape
function rowToUser(row: typeof extensionUsers.$inferSelect): ExtensionUser {
  return {
    id: row.id,
    email: row.email,
    organizationId: row.organizationId ?? null,
    organizationName: row.organizationName ?? null,
    unsafeSitesCount: row.unsafeSitesCount,
    safeSitesCount: row.safeSitesCount,
    totalScanned: row.totalScanned,
    lastSeen: row.lastSeen.toISOString(),
    createdAt: row.createdAt.toISOString(),
  };
}

export class ExtensionUserModel {

  // Find or create user by email
  // - If user already exists, return them
  // - If not, try to match their email domain to an organization
  // - Then create a new user record
  static async findOrCreate(email: string): Promise<ExtensionUser> {

    // Check if user already exists
    const existing = await db
      .select()
      .from(extensionUsers)
      .where(eq(extensionUsers.email, email))
      .limit(1);

    if (existing.length > 0) {
      return rowToUser(existing[0]);
    }

    // Try to match the email domain to an organization
    // e.g. user@acme.com matches organization with email ending in @acme.com
    const domain = email.split('@')[1];

    const orgResult = await db
      .select({ id: organizations.id, name: organizations.name })
      .from(organizations)
      .where(sql`${organizations.email} ILIKE ${'%@' + domain}`)
      .limit(1);

    const organizationId   = orgResult.length > 0 ? orgResult[0].id   : null;
    const organizationName = orgResult.length > 0 ? orgResult[0].name : null;

    // Insert new user and return the created row
    const inserted = await db
      .insert(extensionUsers)
      .values({
        email,
        organizationId,
        organizationName,
        unsafeSitesCount: 0,
        safeSitesCount: 0,
        totalScanned: 0,
      })
      .returning();

    return rowToUser(inserted[0]);
  }

  // Increment unsafe sites count and total scanned, update lastSeen
  static async incrementUnsafe(email: string): Promise<void> {
    await db
      .update(extensionUsers)
      .set({
        unsafeSitesCount: sql`${extensionUsers.unsafeSitesCount} + 1`,
        totalScanned:     sql`${extensionUsers.totalScanned} + 1`,
        lastSeen:         new Date(),
      })
      .where(eq(extensionUsers.email, email));
  }

  // Increment safe sites count and total scanned, update lastSeen
  static async incrementSafe(email: string): Promise<void> {
    await db
      .update(extensionUsers)
      .set({
        safeSitesCount: sql`${extensionUsers.safeSitesCount} + 1`,
        totalScanned:   sql`${extensionUsers.totalScanned} + 1`,
        lastSeen:       new Date(),
      })
      .where(eq(extensionUsers.email, email));
  }

  // Get a single user by email — returns null if not found
  static async getByEmail(email: string): Promise<ExtensionUser | null> {
    const result = await db
      .select()
      .from(extensionUsers)
      .where(eq(extensionUsers.email, email))
      .limit(1);

    return result.length > 0 ? rowToUser(result[0]) : null;
  }

  // Get all users belonging to an organization, ordered by most unsafe sites first
  static async getByOrganization(organizationId: string): Promise<ExtensionUser[]> {
    const result = await db
      .select()
      .from(extensionUsers)
      .where(eq(extensionUsers.organizationId, organizationId))
      .orderBy(sql`${extensionUsers.unsafeSitesCount} DESC`);

    return result.map(rowToUser);
  }
}