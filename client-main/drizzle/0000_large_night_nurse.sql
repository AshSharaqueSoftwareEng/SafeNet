CREATE TABLE "organizations" (
	"org_id" serial PRIMARY KEY NOT NULL,
	"org_name" varchar(255) NOT NULL,
	"org_email" varchar(255) NOT NULL,
	"org_phone" varchar(20) NOT NULL,
	"org_url" varchar(255),
	"business_reg" varchar(255),
	"tax_document" varchar(255),
	"tas_document" varchar(255),
	"org_details" text,
	"activate" boolean DEFAULT false NOT NULL,
	CONSTRAINT "organizations_org_email_unique" UNIQUE("org_email")
);
--> statement-breakpoint
CREATE TABLE "supervisor_students" (
	"id" serial PRIMARY KEY NOT NULL,
	"supervisor_id" integer NOT NULL,
	"student_id" integer NOT NULL,
	"org_id" integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE "users" (
	"user_id" serial PRIMARY KEY NOT NULL,
	"fName" varchar(100) NOT NULL,
	"lName" varchar(100) NOT NULL,
	"email" varchar(255) NOT NULL,
	"contact" varchar(20),
	"hash" varchar(255) NOT NULL,
	"role" varchar(50) NOT NULL,
	"organization_id" integer,
	"is_active" boolean DEFAULT true NOT NULL,
	CONSTRAINT "users_email_unique" UNIQUE("email")
);
--> statement-breakpoint
ALTER TABLE "supervisor_students" ADD CONSTRAINT "supervisor_students_supervisor_id_users_user_id_fk" FOREIGN KEY ("supervisor_id") REFERENCES "public"."users"("user_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "supervisor_students" ADD CONSTRAINT "supervisor_students_student_id_users_user_id_fk" FOREIGN KEY ("student_id") REFERENCES "public"."users"("user_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "supervisor_students" ADD CONSTRAINT "supervisor_students_org_id_organizations_org_id_fk" FOREIGN KEY ("org_id") REFERENCES "public"."organizations"("org_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "users" ADD CONSTRAINT "users_organization_id_organizations_org_id_fk" FOREIGN KEY ("organization_id") REFERENCES "public"."organizations"("org_id") ON DELETE no action ON UPDATE no action;