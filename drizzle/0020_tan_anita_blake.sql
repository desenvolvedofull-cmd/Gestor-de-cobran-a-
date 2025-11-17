CREATE TABLE `favoritedLeads` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`leadName` varchar(255) NOT NULL,
	`leadCompany` varchar(255),
	`leadEmail` varchar(320),
	`leadPhone` varchar(20),
	`leadInstagram` varchar(255),
	`leadState` varchar(2) NOT NULL,
	`leadRelevanceScore` decimal(3,2) DEFAULT '0',
	`notes` text,
	`contactedAt` timestamp,
	`status` enum('new','contacted','interested','negotiating','closed','rejected') NOT NULL DEFAULT 'new',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `favoritedLeads_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `searchHistory` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`searchQuery` text NOT NULL,
	`selectedState` varchar(2),
	`filters` text,
	`resultsCount` int NOT NULL DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `searchHistory_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE INDEX `idx_favoritedLeads_userId` ON `favoritedLeads` (`userId`);--> statement-breakpoint
CREATE INDEX `idx_favoritedLeads_status` ON `favoritedLeads` (`status`);--> statement-breakpoint
CREATE INDEX `idx_favoritedLeads_createdAt` ON `favoritedLeads` (`createdAt`);--> statement-breakpoint
CREATE INDEX `idx_searchHistory_userId` ON `searchHistory` (`userId`);--> statement-breakpoint
CREATE INDEX `idx_searchHistory_createdAt` ON `searchHistory` (`createdAt`);