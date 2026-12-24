CREATE TYPE "public"."difficulty" AS ENUM('Easy', 'Medium', 'Hard');--> statement-breakpoint
CREATE TYPE "public"."role" AS ENUM('student', 'organization');--> statement-breakpoint
CREATE TYPE "public"."status" AS ENUM('Active', 'Inactive');--> statement-breakpoint
CREATE TYPE "public"."tip_category" AS ENUM('Passwords', 'Authentication', 'Phishing', 'Updates', 'Network', 'Backups', 'Device Security', 'Privacy', 'Web Safety', 'General');--> statement-breakpoint
CREATE TABLE "blogs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"organization_id" uuid,
	"title" varchar(500) NOT NULL,
	"content" text NOT NULL,
	"excerpt" text NOT NULL,
	"category" varchar(100) NOT NULL,
	"author" varchar(255) NOT NULL,
	"image" varchar(50) DEFAULT '📝',
	"read_count" integer DEFAULT 0,
	"is_public" boolean DEFAULT false NOT NULL,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "extension_users" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"email" varchar(255) NOT NULL,
	"organization_id" uuid,
	"organization_name" varchar(255),
	"unsafe_sites_count" integer DEFAULT 0 NOT NULL,
	"safe_sites_count" integer DEFAULT 0 NOT NULL,
	"total_scanned" integer DEFAULT 0 NOT NULL,
	"last_seen" timestamp DEFAULT now() NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "extension_users_email_unique" UNIQUE("email")
);
--> statement-breakpoint
CREATE TABLE "organizations" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"username" varchar(255) NOT NULL,
	"email" varchar(255) NOT NULL,
	"organization_name" varchar(255) NOT NULL,
	"organization_type" varchar(50) NOT NULL,
	"website" varchar(255),
	"contact_number" varchar(50) NOT NULL,
	"hash" varchar(255) NOT NULL,
	"name" varchar(255),
	"theme" varchar(255),
	"phone" varchar(50),
	"founded_date" varchar(50),
	"joined_date" varchar(50),
	"status" "status" DEFAULT 'Active',
	"details" text,
	"core_focus_1" varchar(255),
	"core_focus_2" varchar(255),
	"core_focus_3" varchar(255),
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now(),
	CONSTRAINT "organizations_username_unique" UNIQUE("username"),
	CONSTRAINT "organizations_email_unique" UNIQUE("email")
);
--> statement-breakpoint
CREATE TABLE "quizzes" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"organization_id" uuid,
	"question" text NOT NULL,
	"options" text[] NOT NULL,
	"correct_answer" integer NOT NULL,
	"category" varchar(100) NOT NULL,
	"difficulty" "difficulty" NOT NULL,
	"attempts" integer DEFAULT 0,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "tips" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"message" text NOT NULL,
	"category" "tip_category" DEFAULT 'General' NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "users" (
	"user_id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "users_user_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"username" varchar(255) NOT NULL,
	"email" varchar(255) NOT NULL,
	"firstName" varchar(255) NOT NULL,
	"lastName" varchar(255) NOT NULL,
	"hash" varchar(255) NOT NULL,
	"role" "role" DEFAULT 'student' NOT NULL,
	"organization_id" uuid,
	CONSTRAINT "users_username_unique" UNIQUE("username"),
	CONSTRAINT "users_email_unique" UNIQUE("email")
);
--> statement-breakpoint
ALTER TABLE "blogs" ADD CONSTRAINT "blogs_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "public"."organizations"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "extension_users" ADD CONSTRAINT "extension_users_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "public"."organizations"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "quizzes" ADD CONSTRAINT "quizzes_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "public"."organizations"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "users" ADD CONSTRAINT "users_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "public"."organizations"("id") ON DELETE no action ON UPDATE no action;