CREATE TABLE `custom_measurement_types` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`name_key` text NOT NULL,
	`unit` text NOT NULL,
	`archived` integer DEFAULT false NOT NULL,
	`unit_locked` integer DEFAULT false NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `custom_measurement_types_name_idx` ON `custom_measurement_types` (`name_key`);--> statement-breakpoint
DROP INDEX `measurements_session_type_idx`;--> statement-breakpoint
ALTER TABLE `measurements` ADD `custom_type_id` text REFERENCES custom_measurement_types(id);--> statement-breakpoint
CREATE UNIQUE INDEX `measurements_session_custom_type_idx` ON `measurements` (`session_id`,`custom_type_id`) WHERE "measurements"."custom_type_id" IS NOT NULL;--> statement-breakpoint
CREATE UNIQUE INDEX `measurements_session_type_idx` ON `measurements` (`session_id`,`type`) WHERE "measurements"."custom_type_id" IS NULL;