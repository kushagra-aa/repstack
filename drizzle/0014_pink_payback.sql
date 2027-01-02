ALTER TABLE `settings` ADD `reminders_enabled` integer DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE `settings` ADD `reminder_days` integer DEFAULT 42 NOT NULL;--> statement-breakpoint
ALTER TABLE `settings` ADD `reminder_minutes` integer DEFAULT 1080 NOT NULL;