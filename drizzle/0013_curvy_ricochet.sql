CREATE TABLE `customerSegments` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`name` varchar(255) NOT NULL,
	`description` text,
	`rules` text NOT NULL,
	`customerCount` int NOT NULL DEFAULT 0,
	`isActive` boolean NOT NULL DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `customerSegments_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `emailConfigs` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`smtpHost` varchar(255) NOT NULL,
	`smtpPort` int NOT NULL,
	`smtpUser` varchar(255) NOT NULL,
	`smtpPassword` text NOT NULL,
	`fromEmail` varchar(320) NOT NULL,
	`fromName` varchar(255),
	`isActive` boolean NOT NULL DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `emailConfigs_id` PRIMARY KEY(`id`),
	CONSTRAINT `emailConfigs_userId_unique` UNIQUE(`userId`)
);
--> statement-breakpoint
CREATE TABLE `emailMessages` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`customerId` int,
	`subject` varchar(255) NOT NULL,
	`body` text NOT NULL,
	`recipientEmail` varchar(320) NOT NULL,
	`status` enum('pending','sent','failed','bounced') NOT NULL DEFAULT 'pending',
	`sentAt` timestamp,
	`failureReason` text,
	`messageType` enum('manual','automated','template') NOT NULL DEFAULT 'manual',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `emailMessages_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `segmentMembers` (
	`id` int AUTO_INCREMENT NOT NULL,
	`segmentId` int NOT NULL,
	`customerId` int NOT NULL,
	`addedAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `segmentMembers_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `testNotifications` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`abTestId` int NOT NULL,
	`type` enum('test_started','test_completed','winner_identified','significance_reached') NOT NULL,
	`title` varchar(255) NOT NULL,
	`message` text NOT NULL,
	`isRead` boolean NOT NULL DEFAULT false,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `testNotifications_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE INDEX `idx_customerSegments_userId` ON `customerSegments` (`userId`);--> statement-breakpoint
CREATE INDEX `idx_customerSegments_isActive` ON `customerSegments` (`isActive`);--> statement-breakpoint
CREATE INDEX `idx_emailConfigs_userId` ON `emailConfigs` (`userId`);--> statement-breakpoint
CREATE INDEX `idx_emailMessages_userId` ON `emailMessages` (`userId`);--> statement-breakpoint
CREATE INDEX `idx_emailMessages_customerId` ON `emailMessages` (`customerId`);--> statement-breakpoint
CREATE INDEX `idx_emailMessages_status` ON `emailMessages` (`status`);--> statement-breakpoint
CREATE INDEX `idx_segmentMembers_segmentId` ON `segmentMembers` (`segmentId`);--> statement-breakpoint
CREATE INDEX `idx_segmentMembers_customerId` ON `segmentMembers` (`customerId`);--> statement-breakpoint
CREATE INDEX `idx_segmentMembers_unique` ON `segmentMembers` (`segmentId`,`customerId`);--> statement-breakpoint
CREATE INDEX `idx_testNotifications_userId` ON `testNotifications` (`userId`);--> statement-breakpoint
CREATE INDEX `idx_testNotifications_abTestId` ON `testNotifications` (`abTestId`);--> statement-breakpoint
CREATE INDEX `idx_testNotifications_isRead` ON `testNotifications` (`isRead`);