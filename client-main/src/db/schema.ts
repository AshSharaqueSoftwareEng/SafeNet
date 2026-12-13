import {
  pgTable,
  serial,
  varchar,
  boolean,
  integer,
  text,
} from "drizzle-orm/pg-core";

// ------------------ ORGANIZATION ------------------
export const organizations = pgTable("organizations", {
  orgId: serial("org_id").primaryKey(),
  orgName: varchar("org_name", { length: 255 }).notNull(),
  orgEmail: varchar("org_email", { length: 255 }).notNull().unique(),
  orgPhone: varchar("org_phone", { length: 20 }).notNull(),
  orgUrl: varchar("org_url", { length: 255 }),
  businessReg: varchar("business_reg", { length: 255 }),
  taxDocument: varchar("tax_document", { length: 255 }),
  tasDocument: varchar("tas_document", { length: 255 }), 
  orgDetails: text("org_details"),
  activate: boolean("activate").default(false).notNull(),
});

// ------------------ USER ------------------
export const users = pgTable("users", {
  userId: serial("user_id").primaryKey(),
  fName: varchar("fName", { length: 100 }).notNull(),
  lName: varchar("lName", { length: 100 }).notNull(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  contact: varchar("contact", { length: 20 }),
  hash: varchar("hash", { length: 255 }).notNull(), 
  role: varchar("role", { length: 50 }).notNull(),
  organizationId: integer("organization_id")
    .references(() => organizations.orgId), 
  isActive: boolean("is_active").default(true).notNull(),
});

// ------------------ SUPERVISOR_STUDENTS ------------------
export const supervisorStudents = pgTable("supervisor_students", {
  id: serial("id").primaryKey(),
  supervisorId: integer("supervisor_id")
    .references(() => users.userId)
    .notNull(),
  studentId: integer("student_id")
    .references(() => users.userId)
    .notNull(),
  orgId: integer("org_id")
    .references(() => organizations.orgId)
    .notNull(),
});

