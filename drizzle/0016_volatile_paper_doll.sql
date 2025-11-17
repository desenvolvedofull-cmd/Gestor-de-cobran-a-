CREATE TABLE `delayedNotificationConfigs` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`isEnabled` boolean NOT NULL DEFAULT false,
	`delayDays` int NOT NULL DEFAULT 7,
	`notificationType` enum('dashboard','email','both') NOT NULL DEFAULT 'dashboard',
	`sendToEmail` boolean NOT NULL DEFAULT false,
	`emailAddress` varchar(320),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `delayedNotificationConfigs_id` PRIMARY KEY(`id`),
	CONSTRAINT `delayedNotificationConfigs_userId_unique` UNIQUE(`userId`)
);
--> statement-breakpoint
CREATE TABLE `delayedNotifications` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`debtId` int NOT NULL,
	`customerId` int NOT NULL,
	`daysOverdue` int NOT NULL,
	`notificationStatus` enum('pending','sent','read','dismissed') NOT NULL DEFAULT 'pending',
	`notificationType` enum('dashboard','email','both') NOT NULL DEFAULT 'dashboard',
	`title` varchar(255) NOT NULL,
	`message` text NOT NULL,
	`debtAmount` int NOT NULL,
	`customerName` varchar(255) NOT NULL,
	`customerPhone` varchar(20),
	`dueDate` timestamp NOT NULL,
	`readAt` timestamp,
	`sentAt` timestamp,
	`emailSentAt` timestamp,
	`dismissedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `delayedNotifications_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE INDEX `idx_delayedNotificationConfigs_userId` ON `delayedNotificationConfigs` (`userId`);--> statement-breakpoint
CREATE INDEX `idx_delayedNotifications_userId` ON `delayedNotifications` (`userId`);--> statement-breakpoint
CREATE INDEX `idx_delayedNotifications_debtId` ON `delayedNotifications` (`debtId`);--> statement-breakpoint
CREATE INDEX `idx_delayedNotifications_customerId` ON `delayedNotifications` (`customerId`);--> statement-breakpoint
CREATE INDEX `idx_delayedNotifications_notificationStatus` ON `delayedNotifications` (`notificationStatus`);--> statement-breakpoint
CREATE INDEX `idx_delayedNotifications_createdAt` ON `delayedNotifications` (`createdAt`);