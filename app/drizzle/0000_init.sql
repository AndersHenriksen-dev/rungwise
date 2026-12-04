CREATE TABLE `answer_events` (
	`id` text PRIMARY KEY NOT NULL,
	`question_id` text NOT NULL,
	`node_id` text NOT NULL,
	`depth` text NOT NULL,
	`format` text NOT NULL,
	`context` text NOT NULL,
	`checkpoint_id` text,
	`correct` integer NOT NULL,
	`answered_at` text NOT NULL,
	`device_id` text NOT NULL,
	`response` text,
	`synced_at` text
);
--> statement-breakpoint
CREATE INDEX `answer_events_node_idx` ON `answer_events` (`node_id`);--> statement-breakpoint
CREATE INDEX `answer_events_unsynced_idx` ON `answer_events` (`synced_at`);--> statement-breakpoint
CREATE TABLE `content_packs` (
	`area` text PRIMARY KEY NOT NULL,
	`version` integer NOT NULL,
	`valid_as_of` text NOT NULL,
	`route` text NOT NULL,
	`imported_at` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `edges` (
	`from_id` text NOT NULL,
	`to_id` text NOT NULL,
	`area` text NOT NULL,
	PRIMARY KEY(`from_id`, `to_id`)
);
--> statement-breakpoint
CREATE INDEX `edges_to_idx` ON `edges` (`to_id`);--> statement-breakpoint
CREATE TABLE `lessons` (
	`id` text PRIMARY KEY NOT NULL,
	`node_id` text NOT NULL,
	`area` text NOT NULL,
	`title` text NOT NULL,
	`body` text NOT NULL
);
--> statement-breakpoint
CREATE INDEX `lessons_node_idx` ON `lessons` (`node_id`);--> statement-breakpoint
CREATE TABLE `meta` (
	`key` text PRIMARY KEY NOT NULL,
	`value` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `nodes` (
	`id` text PRIMARY KEY NOT NULL,
	`title` text NOT NULL,
	`area` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `questions` (
	`id` text PRIMARY KEY NOT NULL,
	`node_id` text NOT NULL,
	`area` text NOT NULL,
	`depth` text NOT NULL,
	`format` text NOT NULL,
	`body` text NOT NULL
);
--> statement-breakpoint
CREATE INDEX `questions_node_idx` ON `questions` (`node_id`);--> statement-breakpoint
CREATE TABLE `sources` (
	`id` text PRIMARY KEY NOT NULL,
	`area` text NOT NULL,
	`body` text NOT NULL
);
