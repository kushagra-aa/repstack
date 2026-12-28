CREATE TABLE `rest_timers` (
	`workout_id` text PRIMARY KEY NOT NULL,
	`duration_seconds` integer NOT NULL,
	`ends_at` integer,
	`remaining_ms` integer NOT NULL,
	FOREIGN KEY (`workout_id`) REFERENCES `workouts`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
ALTER TABLE `settings` ADD `auto_rest` integer DEFAULT true NOT NULL;--> statement-breakpoint
ALTER TABLE `settings` ADD `rest_seconds` integer DEFAULT 90 NOT NULL;