import { pgTable, uuid, varchar, text, timestamp, integer, pgEnum, boolean, jsonb, real, primaryKey, vector } from "drizzle-orm/pg-core";
export const statusEnum = pgEnum('status', ['Active', 'Inactive']);
export const difficultyEnum = pgEnum('difficulty', ['Easy', 'Medium', 'Hard']);

export const roleEnum = pgEnum("role", ["student", "organization", "admin" , "supervisor"]);
export const subscriptionPlanEnum = pgEnum('subscription_plan', ['free', 'pro']);

export const subscriptionStatusEnum = pgEnum('subscription_status', [
  'active', 
  'canceling', 
  'cancelled'
]);

export const supervisorStatusEnum = pgEnum("supervisor_status", [
  "invited",
  "active",
  "inactive",
]);

// Batches — groupings of students within an organization
export const batches = pgTable('batches', {
  id: uuid('id').primaryKey().defaultRandom(),
  organizationId: uuid('organization_id').references(() => organizations.id, { onDelete: 'cascade' }).notNull(),
  name: varchar('name', { length: 255 }).notNull(),
  description: text('description'),
  createdAt: timestamp('created_at').defaultNow(),
});

// Students
export const usersTable = pgTable("users", {
  user_id: integer().primaryKey().generatedAlwaysAsIdentity(),
  username: varchar({ length: 255 }).notNull().unique(),
  email: varchar({ length: 255 }).notNull().unique(),
  firstName: varchar({ length: 255 }).notNull(),
  lastName: varchar({ length: 255 }).notNull(),
  hash: varchar({ length: 255 }).notNull(),
  role: roleEnum("role").notNull().default("student"),
  organizationId: uuid("organization_id").references(() => organizations.id),
  batchId: uuid("batch_id").references(() => batches.id, { onDelete: 'set null' }),
  otpCode: varchar("otp_code", { length: 6 }),
  otpExpiresAt: timestamp("otp_expires_at"),
});

export const organizations = pgTable('organizations', {
  // Auth fields (from organizationsTable)
 id: uuid("id").primaryKey().defaultRandom().notNull(),
  username: varchar('username', { length: 255 }).notNull().unique(),
  email: varchar('email', { length: 255 }).notNull().unique(),
  organizationName: varchar('organization_name', { length: 255 }).notNull(),
  organizationType: varchar('organization_type', { length: 50 }).notNull(), // remote, hybrid, onsite
  website: varchar('website', { length: 255 }),
  contactNumber: varchar('contact_number', { length: 50 }).notNull(),
  hash: varchar('hash', { length: 255 }).notNull(),

  //Reset password fields
  otpCode: varchar("otp_code", { length: 6 }),
  otpExpiresAt: timestamp("otp_expires_at"),

  // Profile fields (from organizations)
  name: varchar('name', { length: 255 }),
  theme: varchar('theme', { length: 255 }),
  phone: varchar('phone', { length: 50 }),
  foundedDate: varchar('founded_date', { length: 50 }),
  joinedDate: varchar('joined_date', { length: 50 }),
  status: statusEnum('status').default('Active'),
  details: text('details'),
  coreFocus1: varchar('core_focus_1', { length: 255 }),
  coreFocus2: varchar('core_focus_2', { length: 255 }),
  coreFocus3: varchar('core_focus_3', { length: 255 }),

  // Timestamps
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

export const quizzes = pgTable('quizzes', {
  id: uuid('id').primaryKey().defaultRandom(),
  organizationId: uuid('organization_id').references(() => organizations.id, { onDelete: 'cascade' }),
  title: varchar('title', { length: 255 }).notNull(), // Quiz title/name
  description: text('description'), // Quiz description
  category: varchar('category', { length: 100 }).notNull(),
  totalQuestions: integer('total_questions').default(0),
  attempts: integer('attempts').default(0),
  createdAt: timestamp('created_at').defaultNow(),
});

// Individual questions within a quiz
export const quizQuestions = pgTable('quiz_questions', {
  id: uuid('id').primaryKey().defaultRandom(),
  quizId: uuid('quiz_id').references(() => quizzes.id, { onDelete: 'cascade' }).notNull(),
  question: text('question').notNull(),
  options: text('options').array().notNull(), // Array of options
  correctAnswer: integer('correct_answer').notNull(), // Index of correct option
  difficulty: difficultyEnum('difficulty').notNull(),
  order: integer('order').notNull(), // Question order in quiz
  createdAt: timestamp('created_at').defaultNow(),
});



export const extensionUsers = pgTable('extension_users', {
  id: uuid('id').primaryKey().defaultRandom(),
  email: varchar('email', { length: 255 }).notNull().unique(),
  organizationId: uuid('organization_id').references(() => organizations.id, { onDelete: 'set null' }),
  organizationName: varchar('organization_name', { length: 255 }),
  unsafeSitesCount: integer('unsafe_sites_count').default(0).notNull(),
  safeSitesCount: integer('safe_sites_count').default(0).notNull(),
  totalScanned: integer('total_scanned').default(0).notNull(),
  lastSeen: timestamp('last_seen').defaultNow().notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});


export const blogs = pgTable('blogs', {
  id:             uuid('id').primaryKey().defaultRandom(),
 organizationId: uuid("organization_id").references(() => organizations.id, {
    onDelete: "set null",  // <-- make sure this is lowercase "set null"
    onUpdate: "no action",
  }),
  title:          varchar('title',    { length: 500 }).notNull(),
  content:        text('content').notNull(),
  excerpt:        text('excerpt').notNull(),
  category:       varchar('category', { length: 100 }).notNull(),
  author:         varchar('author',   { length: 255 }).notNull(),
  image:          varchar('image',    { length: 50 }).default('📝'),
  readCount:      integer('read_count').default(0),
  isPublic:       boolean('is_public').default(false).notNull(),  // ← new
  createdAt:      timestamp('created_at').defaultNow(),
});

// Quiz Results — Track student quiz completion
export const quizResults = pgTable('quiz_results', {
  id: uuid('id').primaryKey().defaultRandom(),
  studentId: integer('student_id').references(() => usersTable.user_id, { onDelete: 'cascade' }).notNull(),
  quizId: uuid('quiz_id').references(() => quizzes.id, { onDelete: 'cascade' }).notNull(),
  score: integer('score').notNull(), // Percentage or points
  completed: boolean('completed').default(false).notNull(),
  completedAt: timestamp('completed_at'),
  createdAt: timestamp('created_at').defaultNow(),
});

export const tipCategoryEnum = pgEnum('tip_category', ['Passwords', 'Authentication', 'Phishing', 'Updates', 'Network', 'Backups', 'Device Security', 'Privacy', 'Web Safety', 'General']);
 
export const tips = pgTable('tips', {
  id:        uuid('id').primaryKey().defaultRandom(),
  message:   text('message').notNull(),
  category:  tipCategoryEnum('category').default('General').notNull(),
  isActive:  boolean('is_active').default(true).notNull(),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

// Tracking codes — one-time codes sent to students to activate extension tracking
export const trackingCodes = pgTable('tracking_codes', {
  id:        uuid('id').primaryKey().defaultRandom(),
  code:      varchar('code', { length: 32 }).notNull().unique(),
  orgId:     uuid('org_id').references(() => organizations.id, { onDelete: 'cascade' }).notNull(),
  batchId:   uuid('batch_id').references(() => batches.id, { onDelete: 'cascade' }).notNull(),
  studentId: integer('student_id').references(() => usersTable.user_id, { onDelete: 'cascade' }).notNull(),
  email:     varchar('email', { length: 255 }).notNull(),
  usedAt:    timestamp('used_at'),           // null = unused
  emailSentAt: timestamp('email_sent_at'),   // null = not yet emailed
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// Blog reads — one row per (student, blog) pair, recorded after ≥30s on page
export const blogReads = pgTable('blog_reads', {
  id:        uuid('id').primaryKey().defaultRandom(),
  studentId: integer('student_id').references(() => usersTable.user_id, { onDelete: 'cascade' }).notNull(),
  blogId:    uuid('blog_id').references(() => blogs.id, { onDelete: 'cascade' }).notNull(),
  readAt:    timestamp('read_at').defaultNow().notNull(),
});

// Threat events — one row per site scan from the extension
export const threatEvents = pgTable('threat_events', {
  id:             uuid('id').primaryKey().defaultRandom(),
  email:          varchar('email', { length: 255 }).notNull(),
  orgId:          uuid('org_id').references(() => organizations.id, { onDelete: 'cascade' }),
  batchId:        uuid('batch_id').references(() => batches.id, { onDelete: 'set null' }),
  domain:         varchar('domain', { length: 512 }).notNull(),
  url:            text('url'),
  isThreat:       boolean('is_threat').notNull().default(false),
  score:          real('score').default(0),
  threatType:     varchar('threat_type', { length: 128 }),  // top finding type e.g. MALWARE
  severity:       varchar('severity', { length: 32 }),       // high | medium | low
  findings:       jsonb('findings'),                          // full findings array from extension
  createdAt:      timestamp('created_at').defaultNow().notNull(),
});


export const subscriptionPlans = pgTable('subscription_plans', {
  id:            uuid('id').primaryKey().defaultRandom(),
  name:          subscriptionPlanEnum('name').notNull().unique(),
  displayName:   varchar('display_name', { length: 100 }).notNull(),
  price:         integer('price').notNull().default(0),
  stripePriceId: varchar('stripe_price_id', { length: 255 }),
  hasAnalytics:  boolean('has_analytics').notNull().default(false),
  hasReports:    boolean('has_reports').notNull().default(false),
  createdAt:     timestamp('created_at').defaultNow(),
});
 
// organization_subscriptions — one row per organization, tracks their active plan
export const organizationSubscriptions = pgTable('organization_subscriptions', {
  id:                   uuid('id').primaryKey().defaultRandom(),
  organizationId:       uuid('organization_id')
                          .notNull()
                          .unique()
                          .references(() => organizations.id, { onDelete: 'cascade' }),
  planId:               uuid('plan_id')
                          .notNull()
                          .references(() => subscriptionPlans.id),
  plan:                 subscriptionPlanEnum('plan').notNull().default('free'),
  status:               subscriptionStatusEnum('status').notNull().default('active'),
  stripeCustomerId:     varchar('stripe_customer_id',     { length: 255 }),
  stripeSubscriptionId: varchar('stripe_subscription_id', { length: 255 }),
  startedAt:            timestamp('started_at').defaultNow(),
  expiresAt:            timestamp('expires_at'),
  createdAt:            timestamp('created_at').defaultNow(),
  updatedAt:            timestamp('updated_at').defaultNow(),


  
});

export const supervisors = pgTable("supervisors", {
  id:            uuid("id").primaryKey().defaultRandom(),
  orgId:         uuid("org_id")
                   .notNull()
                   .references(() => organizations.id, { onDelete: "cascade" }),
  firstName:     varchar("first_name", { length: 100 }).notNull(),
  lastName:      varchar("last_name",  { length: 100 }).notNull(),
  email:         varchar("email",      { length: 255 }).notNull(),
  phone:         varchar("phone",      { length: 50  }),
  status:        supervisorStatusEnum("status").notNull().default("invited"),
  mustChangePassword: boolean("must_change_password").default(true).notNull(),
  userId:        integer("user_id").references(() => usersTable.user_id, { onDelete: "set null" }),
  inviteToken:        varchar("invite_token",    { length: 255 }),
  inviteSentAt:  timestamp("invite_sent_at"),
  lastLoginAt:   timestamp("last_login_at"),
  createdAt:     timestamp("created_at").defaultNow().notNull(),
  updatedAt:     timestamp("updated_at").defaultNow().notNull(),
});
export const batchSupervisors = pgTable("batch_supervisors", {
  batchId:      uuid("batch_id")
                  .notNull()
                  .references(() => batches.id, { onDelete: "cascade" }),
  supervisorId: uuid("supervisor_id")
                  .notNull()
                  .references(() => supervisors.id, { onDelete: "cascade" }),
  assignedAt:   timestamp("assigned_at").defaultNow().notNull(),
},
// Composite primary key
(table) => ({
  pk: primaryKey({ columns: [table.batchId, table.supervisorId] }),
}));

// ── Chat messages ─────────────────────────────────────────────────────────────

export const chatMessages = pgTable("chat_messages", {
  id:           uuid("id").primaryKey().defaultRandom(),
  orgId:        uuid("org_id").notNull().references(() => organizations.id, { onDelete: "cascade" }),
  roomType:     varchar("room_type",   { length: 32 }).notNull().default("supervisor_student"),
  supervisorId: uuid("supervisor_id").references(() => supervisors.id,  { onDelete: "cascade" }),
  studentId:    integer("student_id").references(() => usersTable.user_id, { onDelete: "cascade" }),
  senderType:   varchar("sender_type", { length: 20 }).notNull(),  // supervisor | student | organization
  senderId:     varchar("sender_id",   { length: 255 }).notNull(), // uuid or integer as string
  senderName:   varchar("sender_name", { length: 255 }).notNull(),
  content:      text("content").notNull(),
  readAt:       timestamp("read_at"),
  createdAt:    timestamp("created_at").defaultNow().notNull(),
});

// ── Knowledge Base ────────────────────────────────────────────────────────────

export const knowledgeBase = pgTable("knowledge_base", {
  id: uuid("id").primaryKey().defaultRandom(),

  // Content
  title: varchar("title", { length: 500 }).notNull(),
  content: text("content").notNull(),

  category: varchar("category", { length: 100 }).notNull(), // e.g. "Phishing"
  tags: text("tags").array().default([]), // e.g. ['owasp', 'sql-injection']

  viewCount: integer("view_count").default(0).notNull(),
  vector: vector("vector", { dimensions: 1536 }), // dimensions mean the length of the embedding vector

  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// ─── Inferred Types ───────────────────────────────────────────────────────────
export type Organization             = typeof organizations.$inferSelect;
export type NewOrganization          = typeof organizations.$inferInsert;
export type SubscriptionPlan         = typeof subscriptionPlans.$inferSelect;
export type OrganizationSubscription = typeof organizationSubscriptions.$inferSelect;
export type Supervisor       = typeof supervisors.$inferSelect;
export type NewSupervisor    = typeof supervisors.$inferInsert;
export type BatchSupervisor  = typeof batchSupervisors.$inferSelect;
export type KnowledgeBase = typeof knowledgeBase.$inferSelect;
export type NewKnowledgeBase = typeof knowledgeBase.$inferInsert;
