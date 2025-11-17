CREATE TABLE `systemUsers` (
	`id` int AUTO_INCREMENT NOT NULL,
	`email` varchar(320) NOT NULL,
	`passwordHash` varchar(255) NOT NULL,
	`name` varchar(255) NOT NULL,
	`role` enum('user','manager','supervisor') NOT NULL DEFAULT 'user',
	`isActive` boolean NOT NULL DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	`lastLogin` timestamp,
	CONSTRAINT `systemUsers_id` PRIMARY KEY(`id`),
	CONSTRAINT `systemUsers_email_unique` UNIQUE(`email`)
);
--> statement-breakpoint
CREATE INDEX `idx_systemUsers_email` ON `systemUsers` (`email`);