CREATE TABLE `systemNotifications` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`title` varchar(255) NOT NULL,
	`message` text NOT NULL,
	`type` enum('info','success','warning','error','update') NOT NULL DEFAULT 'info',
	`icon` varchar(100),
	`actionUrl` varchar(500),
	`actionLabel` varchar(100),
	`isRead` boolean NOT NULL DEFAULT false,
	`readAt` timestamp,
	`expiresAt` timestamp,
	`createdBy` int,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `systemNotifications_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE INDEX `idx_systemNotifications_userId` ON `systemNotifications` (`userId`);--> statement-breakpoint
CREATE INDEX `idx_systemNotifications_isRead` ON `systemNotifications` (`isRead`);--> statement-breakpoint
CREATE INDEX `idx_systemNotifications_createdAt` ON `systemNotifications` (`createdAt`);--> statement-breakpoint
CREATE INDEX `idx_systemNotifications_expiresAt` ON `systemNotifications` (`expiresAt`);