CREATE TABLE `activeSessions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`sessionToken` varchar(255) NOT NULL,
	`ipAddress` varchar(45),
	`userAgent` text,
	`lastActivityAt` timestamp NOT NULL DEFAULT (now()),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`expiresAt` timestamp NOT NULL,
	CONSTRAINT `activeSessions_id` PRIMARY KEY(`id`),
	CONSTRAINT `activeSessions_sessionToken_unique` UNIQUE(`sessionToken`)
);
--> statement-breakpoint
CREATE INDEX `idx_activeSessions_userId` ON `activeSessions` (`userId`);--> statement-breakpoint
CREATE INDEX `idx_activeSessions_sessionToken` ON `activeSessions` (`sessionToken`);--> statement-breakpoint
CREATE INDEX `idx_activeSessions_expiresAt` ON `activeSessions` (`expiresAt`);