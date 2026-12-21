import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_users_role" AS ENUM('admin', 'editor', 'technical-reviewer', 'publisher', 'lead-handler');
  CREATE TYPE "public"."enum_pages_template" AS ENUM('H', 'L', 'S', 'P', 'I', 'C', 'R', 'A');
  CREATE TYPE "public"."enum_pages_status" AS ENUM('draft', 'review', 'published', 'archived');
  CREATE TYPE "public"."enum_pages_readiness_service_status" AS ENUM('staged-for-review', 'demo-led', 'pilot', 'assessment', 'consultative', 'developing', 'research-prototype', 'evidence-led', 'editorial', 'corporate-review');
  CREATE TYPE "public"."enum_pages_readiness_imagery_permission" AS ENUM('approved', 'not-required', 'pending');
  CREATE TYPE "public"."enum_pages_readiness_crm_test_result" AS ENUM('passed', 'not-required', 'pending', 'failed');
  CREATE TABLE "users_sessions" (
	"_order" integer NOT NULL,
	"_parent_id" integer NOT NULL,
	"id" varchar PRIMARY KEY NOT NULL,
	"created_at" timestamp(3) with time zone,
	"expires_at" timestamp(3) with time zone NOT NULL
  );

  CREATE TABLE "users" (
	"id" serial PRIMARY KEY NOT NULL,
	"display_name" varchar NOT NULL,
	"role" "enum_users_role" DEFAULT 'editor' NOT NULL,
	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
	"email" varchar NOT NULL,
	"reset_password_token" varchar,
	"reset_password_expiration" timestamp(3) with time zone,
	"salt" varchar,
	"hash" varchar,
	"reset_password_requested_at" timestamp(3) with time zone,
	"login_attempts" numeric DEFAULT 0,
	"lock_until" timestamp(3) with time zone
  );

  CREATE TABLE "pages_blocks_capabilities" (
	"_order" integer NOT NULL,
	"_parent_id" integer NOT NULL,
	"id" varchar PRIMARY KEY NOT NULL,
	"text" varchar NOT NULL
  );

  CREATE TABLE "pages_blocks_faqs" (
	"_order" integer NOT NULL,
	"_parent_id" integer NOT NULL,
	"id" varchar PRIMARY KEY NOT NULL,
	"question" varchar NOT NULL,
	"answer" varchar NOT NULL
  );

  CREATE TABLE "pages_readiness_evidence_refs" (
	"_order" integer NOT NULL,
	"_parent_id" integer NOT NULL,
	"id" varchar PRIMARY KEY NOT NULL,
	"reference" varchar NOT NULL
  );

  CREATE TABLE "pages_card_paths" (
	"_order" integer NOT NULL,
	"_parent_id" integer NOT NULL,
	"id" varchar PRIMARY KEY NOT NULL,
	"path" varchar NOT NULL
  );

  CREATE TABLE "pages_related_paths" (
	"_order" integer NOT NULL,
	"_parent_id" integer NOT NULL,
	"id" varchar PRIMARY KEY NOT NULL,
	"path" varchar NOT NULL
  );

  CREATE TABLE "pages" (
	"id" serial PRIMARY KEY NOT NULL,
	"content_id" varchar NOT NULL,
	"path" varchar NOT NULL,
	"parent_path" varchar,
	"template" "enum_pages_template" NOT NULL,
	"title" varchar NOT NULL,
	"status" "enum_pages_status" DEFAULT 'draft' NOT NULL,
	"last_edited_by" varchar,
	"blocks_hero_headline" varchar NOT NULL,
	"blocks_hero_intro" varchar NOT NULL,
	"blocks_hero_primary_cta" varchar NOT NULL,
	"blocks_hero_secondary_cta" varchar NOT NULL,
	"blocks_challenge" varchar,
	"blocks_overview" varchar,
	"blocks_process" varchar,
	"blocks_illustrative" varchar,
	"seo_seo_title" varchar NOT NULL,
	"seo_description" varchar NOT NULL,
	"seo_canonical_override" varchar,
	"seo_index" boolean DEFAULT false,
	"seo_language" varchar DEFAULT 'en' NOT NULL,
	"readiness_service_status" "enum_pages_readiness_service_status" NOT NULL,
	"readiness_content_owner" varchar DEFAULT 'Unassigned' NOT NULL,
	"readiness_content_owner_user_id" integer,
	"readiness_technical_owner" varchar DEFAULT 'Unassigned' NOT NULL,
	"readiness_technical_owner_user_id" integer,
	"readiness_technical_owner_last_edited_by" varchar,
	"readiness_technical_reviewer" varchar DEFAULT 'Unassigned' NOT NULL,
	"readiness_technical_reviewer_user_id" integer,
	"readiness_technical_reviewer_last_edited_by" varchar,
	"readiness_bd_reviewer" varchar DEFAULT 'Unassigned' NOT NULL,
	"readiness_bd_reviewer_user_id" integer,
	"readiness_bd_reviewer_last_edited_by" varchar,
	"readiness_commercial_approval" boolean DEFAULT false,
	"readiness_imagery_permission" "enum_pages_readiness_imagery_permission" DEFAULT 'pending' NOT NULL,
	"readiness_seo_complete" boolean DEFAULT false,
	"readiness_cta_destination" varchar DEFAULT '/' NOT NULL,
	"readiness_crm_test_result" "enum_pages_readiness_crm_test_result" DEFAULT 'pending' NOT NULL,
	"readiness_issue_owner" varchar DEFAULT 'Unassigned' NOT NULL,
	"readiness_issue_owner_user_id" integer,
	"readiness_publisher_approval" boolean DEFAULT false,
	"readiness_reviewed_at" timestamp(3) with time zone,
	"readiness_review_due_at" timestamp(3) with time zone,
	"readiness_signed_off_at" timestamp(3) with time zone,
	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );

  CREATE TABLE "payload_kv" (
	"id" serial PRIMARY KEY NOT NULL,
	"key" varchar NOT NULL,
	"data" jsonb NOT NULL
  );

  CREATE TABLE "payload_locked_documents" (
	"id" serial PRIMARY KEY NOT NULL,
	"global_slug" varchar,
	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );

  CREATE TABLE "payload_locked_documents_rels" (
	"id" serial PRIMARY KEY NOT NULL,
	"order" integer,
	"parent_id" integer NOT NULL,
	"path" varchar NOT NULL,
	"users_id" integer,
	"pages_id" integer
  );

  CREATE TABLE "payload_preferences" (
	"id" serial PRIMARY KEY NOT NULL,
	"key" varchar,
	"value" jsonb,
	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );

  CREATE TABLE "payload_preferences_rels" (
	"id" serial PRIMARY KEY NOT NULL,
	"order" integer,
	"parent_id" integer NOT NULL,
	"path" varchar NOT NULL,
	"users_id" integer
  );

  CREATE TABLE "payload_migrations" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" varchar,
	"batch" numeric,
	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );

  ALTER TABLE "users_sessions" ADD CONSTRAINT "users_sessions_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_capabilities" ADD CONSTRAINT "pages_blocks_capabilities_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_faqs" ADD CONSTRAINT "pages_blocks_faqs_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_readiness_evidence_refs" ADD CONSTRAINT "pages_readiness_evidence_refs_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_card_paths" ADD CONSTRAINT "pages_card_paths_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_related_paths" ADD CONSTRAINT "pages_related_paths_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages" ADD CONSTRAINT "pages_readiness_content_owner_user_id_users_id_fk" FOREIGN KEY ("readiness_content_owner_user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages" ADD CONSTRAINT "pages_readiness_technical_owner_user_id_users_id_fk" FOREIGN KEY ("readiness_technical_owner_user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages" ADD CONSTRAINT "pages_readiness_technical_reviewer_user_id_users_id_fk" FOREIGN KEY ("readiness_technical_reviewer_user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages" ADD CONSTRAINT "pages_readiness_bd_reviewer_user_id_users_id_fk" FOREIGN KEY ("readiness_bd_reviewer_user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages" ADD CONSTRAINT "pages_readiness_issue_owner_user_id_users_id_fk" FOREIGN KEY ("readiness_issue_owner_user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."payload_locked_documents"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_pages_fk" FOREIGN KEY ("pages_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_preferences_rels" ADD CONSTRAINT "payload_preferences_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."payload_preferences"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_preferences_rels" ADD CONSTRAINT "payload_preferences_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "users_sessions_order_idx" ON "users_sessions" USING btree ("_order");
  CREATE INDEX "users_sessions_parent_id_idx" ON "users_sessions" USING btree ("_parent_id");
  CREATE INDEX "users_updated_at_idx" ON "users" USING btree ("updated_at");
  CREATE INDEX "users_created_at_idx" ON "users" USING btree ("created_at");
  CREATE UNIQUE INDEX "users_email_idx" ON "users" USING btree ("email");
  CREATE INDEX "pages_blocks_capabilities_order_idx" ON "pages_blocks_capabilities" USING btree ("_order");
  CREATE INDEX "pages_blocks_capabilities_parent_id_idx" ON "pages_blocks_capabilities" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_faqs_order_idx" ON "pages_blocks_faqs" USING btree ("_order");
  CREATE INDEX "pages_blocks_faqs_parent_id_idx" ON "pages_blocks_faqs" USING btree ("_parent_id");
  CREATE INDEX "pages_readiness_evidence_refs_order_idx" ON "pages_readiness_evidence_refs" USING btree ("_order");
  CREATE INDEX "pages_readiness_evidence_refs_parent_id_idx" ON "pages_readiness_evidence_refs" USING btree ("_parent_id");
  CREATE INDEX "pages_card_paths_order_idx" ON "pages_card_paths" USING btree ("_order");
  CREATE INDEX "pages_card_paths_parent_id_idx" ON "pages_card_paths" USING btree ("_parent_id");
  CREATE INDEX "pages_related_paths_order_idx" ON "pages_related_paths" USING btree ("_order");
  CREATE INDEX "pages_related_paths_parent_id_idx" ON "pages_related_paths" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "pages_content_id_idx" ON "pages" USING btree ("content_id");
  CREATE UNIQUE INDEX "pages_path_idx" ON "pages" USING btree ("path");
  CREATE INDEX "pages_readiness_readiness_content_owner_user_idx" ON "pages" USING btree ("readiness_content_owner_user_id");
  CREATE INDEX "pages_readiness_readiness_technical_owner_user_idx" ON "pages" USING btree ("readiness_technical_owner_user_id");
  CREATE INDEX "pages_readiness_readiness_technical_reviewer_user_idx" ON "pages" USING btree ("readiness_technical_reviewer_user_id");
  CREATE INDEX "pages_readiness_readiness_bd_reviewer_user_idx" ON "pages" USING btree ("readiness_bd_reviewer_user_id");
  CREATE INDEX "pages_readiness_readiness_issue_owner_user_idx" ON "pages" USING btree ("readiness_issue_owner_user_id");
  CREATE INDEX "pages_updated_at_idx" ON "pages" USING btree ("updated_at");
  CREATE INDEX "pages_created_at_idx" ON "pages" USING btree ("created_at");
  CREATE UNIQUE INDEX "payload_kv_key_idx" ON "payload_kv" USING btree ("key");
  CREATE INDEX "payload_locked_documents_global_slug_idx" ON "payload_locked_documents" USING btree ("global_slug");
  CREATE INDEX "payload_locked_documents_updated_at_idx" ON "payload_locked_documents" USING btree ("updated_at");
  CREATE INDEX "payload_locked_documents_created_at_idx" ON "payload_locked_documents" USING btree ("created_at");
  CREATE INDEX "payload_locked_documents_rels_order_idx" ON "payload_locked_documents_rels" USING btree ("order");
  CREATE INDEX "payload_locked_documents_rels_parent_idx" ON "payload_locked_documents_rels" USING btree ("parent_id");
  CREATE INDEX "payload_locked_documents_rels_path_idx" ON "payload_locked_documents_rels" USING btree ("path");
  CREATE INDEX "payload_locked_documents_rels_users_id_idx" ON "payload_locked_documents_rels" USING btree ("users_id");
  CREATE INDEX "payload_locked_documents_rels_pages_id_idx" ON "payload_locked_documents_rels" USING btree ("pages_id");
  CREATE INDEX "payload_preferences_key_idx" ON "payload_preferences" USING btree ("key");
  CREATE INDEX "payload_preferences_updated_at_idx" ON "payload_preferences" USING btree ("updated_at");
  CREATE INDEX "payload_preferences_created_at_idx" ON "payload_preferences" USING btree ("created_at");
  CREATE INDEX "payload_preferences_rels_order_idx" ON "payload_preferences_rels" USING btree ("order");
  CREATE INDEX "payload_preferences_rels_parent_idx" ON "payload_preferences_rels" USING btree ("parent_id");
  CREATE INDEX "payload_preferences_rels_path_idx" ON "payload_preferences_rels" USING btree ("path");
  CREATE INDEX "payload_preferences_rels_users_id_idx" ON "payload_preferences_rels" USING btree ("users_id");
  CREATE INDEX "payload_migrations_updated_at_idx" ON "payload_migrations" USING btree ("updated_at");
  CREATE INDEX "payload_migrations_created_at_idx" ON "payload_migrations" USING btree ("created_at");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "users_sessions" CASCADE;
  DROP TABLE "users" CASCADE;
  DROP TABLE "pages_blocks_capabilities" CASCADE;
  DROP TABLE "pages_blocks_faqs" CASCADE;
  DROP TABLE "pages_readiness_evidence_refs" CASCADE;
  DROP TABLE "pages_card_paths" CASCADE;
  DROP TABLE "pages_related_paths" CASCADE;
  DROP TABLE "pages" CASCADE;
  DROP TABLE "payload_kv" CASCADE;
  DROP TABLE "payload_locked_documents" CASCADE;
  DROP TABLE "payload_locked_documents_rels" CASCADE;
  DROP TABLE "payload_preferences" CASCADE;
  DROP TABLE "payload_preferences_rels" CASCADE;
  DROP TABLE "payload_migrations" CASCADE;
  DROP TYPE "public"."enum_users_role";
  DROP TYPE "public"."enum_pages_template";
  DROP TYPE "public"."enum_pages_status";
  DROP TYPE "public"."enum_pages_readiness_service_status";
  DROP TYPE "public"."enum_pages_readiness_imagery_permission";
  DROP TYPE "public"."enum_pages_readiness_crm_test_result";`)
}
