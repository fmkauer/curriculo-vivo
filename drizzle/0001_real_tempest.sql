CREATE TABLE "user_academic_profile" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"institution" text DEFAULT 'ufrgs' NOT NULL,
	"course" text DEFAULT 'engenharia-de-producao' NOT NULL,
	"curriculum" text DEFAULT '2026-1' NOT NULL,
	"completed_codes" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"student_name" text,
	"enrollment" text,
	"history_imported_at" timestamp,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "user_academic_profile_user_id_unique" UNIQUE("user_id")
);
--> statement-breakpoint
ALTER TABLE "user_academic_profile" ADD CONSTRAINT "user_academic_profile_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;