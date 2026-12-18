ALTER TABLE inquiries ADD COLUMN styles integer NOT NULL DEFAULT 0;
--> statement-breakpoint
ALTER TABLE inquiries ADD COLUMN colors integer NOT NULL DEFAULT 0;
--> statement-breakpoint
ALTER TABLE inquiries ADD COLUMN views text NOT NULL DEFAULT '';
--> statement-breakpoint
ALTER TABLE inquiries ADD COLUMN launch_date text NOT NULL DEFAULT '';
--> statement-breakpoint
ALTER TABLE inquiries ADD COLUMN production_mode text NOT NULL DEFAULT '';
--> statement-breakpoint
ALTER TABLE inquiries ADD COLUMN presentation text NOT NULL DEFAULT '';
