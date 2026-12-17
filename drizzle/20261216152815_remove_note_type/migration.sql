PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_works` (
	`id` integer PRIMARY KEY,
	`subjectId` integer NOT NULL,
	`title` text NOT NULL,
	`status` text,
	`deadline` integer,
	`grade` integer,
	`localPath` text,
	`isDummy` integer DEFAULT false NOT NULL,
	CONSTRAINT `fk_works_subjectId_subjects_id_fk` FOREIGN KEY (`subjectId`) REFERENCES `subjects`(`id`) ON DELETE CASCADE,
	CONSTRAINT "works_status_check" CHECK("status" IN ('in_progress', 'done'))
);
--> statement-breakpoint
INSERT INTO `__new_works`(`id`, `subjectId`, `title`, `status`, `deadline`, `grade`, `localPath`, `isDummy`) SELECT `id`, `subjectId`, `title`, `status`, `deadline`, `grade`, `localPath`, `isDummy` FROM `works`;--> statement-breakpoint
DROP TABLE `works`;--> statement-breakpoint
ALTER TABLE `__new_works` RENAME TO `works`;--> statement-breakpoint
PRAGMA foreign_keys=ON;