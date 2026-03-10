CREATE TABLE `measurements` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`type` text NOT NULL,
	`value` real NOT NULL,
	`measured_at` integer NOT NULL,
	`created_at` integer DEFAULT (unixepoch()) NOT NULL
);
