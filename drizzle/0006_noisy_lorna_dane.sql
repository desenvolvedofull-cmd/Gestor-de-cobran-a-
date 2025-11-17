CREATE TABLE `feedbackResponses` (
	`id` int AUTO_INCREMENT NOT NULL,
	`feedbackId` int NOT NULL,
	`adminId` int NOT NULL,
	`message` text NOT NULL,
	`isInternal` boolean NOT NULL DEFAULT false,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `feedbackResponses_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `feedbacks` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`subject` varchar(255) NOT NULL,
	`message` text NOT NULL,
	`category` enum('bug','feature_request','improvement','complaint','praise','other') NOT NULL DEFAULT 'other',
	`status` enum('new','read','in_progress','resolved','closed') NOT NULL DEFAULT 'new',
	`priority` enum('low','medium','high','urgent') NOT NULL DEFAULT 'medium',
	`attachmentUrl` varchar(500),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	`readAt` timestamp,
	`resolvedAt` timestamp,
	CONSTRAINT `feedbacks_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE INDEX `idx_feedbackResponses_feedbackId` ON `feedbackResponses` (`feedbackId`);--> statement-breakpoint
CREATE INDEX `idx_feedbackResponses_adminId` ON `feedbackResponses` (`adminId`);--> statement-breakpoint
CREATE INDEX `idx_feedbacks_userId` ON `feedbacks` (`userId`);--> statement-breakpoint
CREATE INDEX `idx_feedbacks_status` ON `feedbacks` (`status`);--> statement-breakpoint
CREATE INDEX `idx_feedbacks_createdAt` ON `feedbacks` (`createdAt`);