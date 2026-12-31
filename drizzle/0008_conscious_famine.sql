CREATE TABLE `measurement_sessions` (
	`id` text PRIMARY KEY NOT NULL,
	`measured_at` integer NOT NULL,
	`notes` text,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL
);
--> statement-breakpoint
ALTER TABLE `measurements` ADD `session_id` text REFERENCES measurement_sessions(id);--> statement-breakpoint
CREATE UNIQUE INDEX `measurements_session_type_idx` ON `measurements` (`session_id`,`type`);