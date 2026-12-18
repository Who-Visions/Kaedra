ALTER TABLE inquiries ADD COLUMN booking_type TEXT NOT NULL DEFAULT 'project';
--> statement-breakpoint
ALTER TABLE inquiries ADD COLUMN garment TEXT NOT NULL DEFAULT '';
--> statement-breakpoint
ALTER TABLE inquiries ADD COLUMN preferred_time TEXT NOT NULL DEFAULT '';
--> statement-breakpoint
ALTER TABLE inquiries ADD COLUMN channels TEXT NOT NULL DEFAULT '';
--> statement-breakpoint
ALTER TABLE inquiries ADD COLUMN duration TEXT NOT NULL DEFAULT '';
--> statement-breakpoint
ALTER TABLE inquiries ADD COLUMN exclusivity TEXT NOT NULL DEFAULT '';
