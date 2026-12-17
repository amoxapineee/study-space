CREATE TABLE `files` (
	`id` integer PRIMARY KEY,
	`workID` integer NOT NULL,
	`filename` text NOT NULL,
	`filePath` text NOT NULL,
	`createdAt` integer DEFAULT (unixepoch() * 1000) NOT NULL,
	CONSTRAINT `fk_files_workID_works_id_fk` FOREIGN KEY (`workID`) REFERENCES `works`(`id`) ON DELETE CASCADE
);
--> statement-breakpoint
CREATE TABLE `links` (
	`id` integer PRIMARY KEY,
	`workId` integer NOT NULL,
	`title` text NOT NULL,
	`url` text NOT NULL,
	`description` text,
	`createdAt` integer DEFAULT (unixepoch() * 1000) NOT NULL,
	CONSTRAINT `fk_links_workId_works_id_fk` FOREIGN KEY (`workId`) REFERENCES `works`(`id`) ON DELETE CASCADE
);
--> statement-breakpoint
CREATE TABLE `subjects` (
	`id` integer PRIMARY KEY,
	`title` text NOT NULL,
	`teacher` text,
	`semester` text,
	`color` text DEFAULT '#FDFFF5',
	`isDummy` integer DEFAULT false NOT NULL,
	`createdAt` integer DEFAULT (unixepoch() * 1000)
);
--> statement-breakpoint
CREATE TABLE `works` (
	`id` integer PRIMARY KEY,
	`subjectId` integer NOT NULL,
	`title` text NOT NULL,
	`type` text NOT NULL,
	`status` text,
	`deadline` integer,
	`grade` integer,
	`localPath` text,
	`isDummy` integer DEFAULT false NOT NULL,
	`createdAt` integer DEFAULT (unixepoch() * 1000) NOT NULL,
	CONSTRAINT `fk_works_subjectId_subjects_id_fk` FOREIGN KEY (`subjectId`) REFERENCES `subjects`(`id`) ON DELETE CASCADE,
	CONSTRAINT "works_type_check" CHECK("type" IN ('work', 'note', 'dummy')),
	CONSTRAINT "works_type_status" CHECK("status" IN ('in_progress', 'done'))
);
