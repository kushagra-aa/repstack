CREATE TABLE `settings` (
	`id` text PRIMARY KEY NOT NULL,
	`weight_unit` text NOT NULL,
	`weekly_target` integer NOT NULL,
	`prefill` integer NOT NULL,
	`haptics` integer NOT NULL,
	`updated_at` integer NOT NULL
);
--> statement-breakpoint
ALTER TABLE `measurements` ADD `portable_id` text;--> statement-breakpoint
CREATE UNIQUE INDEX `measurements_portable_id_idx` ON `measurements` (`portable_id`);--> statement-breakpoint
UPDATE measurements SET portable_id = lower(hex(randomblob(4)) || '-' || hex(randomblob(2)) || '-4' || substr(hex(randomblob(2)),2) || '-8' || substr(hex(randomblob(2)),2) || '-' || hex(randomblob(6))) WHERE portable_id IS NULL;
