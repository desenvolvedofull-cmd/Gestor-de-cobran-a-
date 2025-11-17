CREATE TABLE `autoResponseExecutions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`ruleId` int NOT NULL,
	`conversationId` int NOT NULL,
	`messageId` int NOT NULL,
	`matchedKeywords` text NOT NULL,
	`actionExecuted` boolean NOT NULL DEFAULT false,
	`result` text,
	`executedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `autoResponseExecutions_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `autoResponseRules` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`name` varchar(255) NOT NULL,
	`keywords` text NOT NULL,
	`action` enum('mark_paid','send_message','create_task','escalate') NOT NULL,
	`actionValue` text,
	`isActive` boolean NOT NULL DEFAULT true,
	`priority` int NOT NULL DEFAULT 1,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `autoResponseRules_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `chatbotConfigs` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`isEnabled` boolean NOT NULL DEFAULT true,
	`systemPrompt` text NOT NULL,
	`model` varchar(50) NOT NULL DEFAULT 'gpt-4',
	`temperature` int NOT NULL DEFAULT 7,
	`maxTokens` int NOT NULL DEFAULT 500,
	`respondToWhatsapp` boolean NOT NULL DEFAULT true,
	`respondToEmail` boolean NOT NULL DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `chatbotConfigs_id` PRIMARY KEY(`id`),
	CONSTRAINT `chatbotConfigs_userId_unique` UNIQUE(`userId`)
);
--> statement-breakpoint
CREATE TABLE `chatbotConversations` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`customerId` int NOT NULL,
	`channel` enum('whatsapp','email','sms') NOT NULL,
	`status` enum('active','closed','escalated') NOT NULL DEFAULT 'active',
	`messageCount` int NOT NULL DEFAULT 0,
	`lastMessageAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `chatbotConversations_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `chatbotMessages` (
	`id` int AUTO_INCREMENT NOT NULL,
	`conversationId` int NOT NULL,
	`role` enum('user','assistant') NOT NULL,
	`content` text NOT NULL,
	`tokens` int NOT NULL DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `chatbotMessages_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `customerResponseMetrics` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`customerId` int NOT NULL,
	`totalMessagesSent` int NOT NULL DEFAULT 0,
	`totalMessagesReceived` int NOT NULL DEFAULT 0,
	`averageResponseTimeMinutes` int NOT NULL DEFAULT 0,
	`bestResponseHour` int,
	`responseRatePercent` int NOT NULL DEFAULT 0,
	`lastUpdatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `customerResponseMetrics_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `smartScheduleConfigs` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`isEnabled` boolean NOT NULL DEFAULT true,
	`optimizeByResponseRate` boolean NOT NULL DEFAULT true,
	`preferredHours` varchar(255) NOT NULL DEFAULT '09:00-18:00',
	`timezone` varchar(50) NOT NULL DEFAULT 'America/Sao_Paulo',
	`minHoursBetweenMessages` int NOT NULL DEFAULT 24,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `smartScheduleConfigs_id` PRIMARY KEY(`id`),
	CONSTRAINT `smartScheduleConfigs_userId_unique` UNIQUE(`userId`)
);
--> statement-breakpoint
CREATE INDEX `idx_autoResponseExecutions_ruleId` ON `autoResponseExecutions` (`ruleId`);--> statement-breakpoint
CREATE INDEX `idx_autoResponseExecutions_conversationId` ON `autoResponseExecutions` (`conversationId`);--> statement-breakpoint
CREATE INDEX `idx_autoResponseExecutions_actionExecuted` ON `autoResponseExecutions` (`actionExecuted`);--> statement-breakpoint
CREATE INDEX `idx_autoResponseRules_userId` ON `autoResponseRules` (`userId`);--> statement-breakpoint
CREATE INDEX `idx_autoResponseRules_isActive` ON `autoResponseRules` (`isActive`);--> statement-breakpoint
CREATE INDEX `idx_chatbotConfigs_userId` ON `chatbotConfigs` (`userId`);--> statement-breakpoint
CREATE INDEX `idx_chatbotConversations_userId` ON `chatbotConversations` (`userId`);--> statement-breakpoint
CREATE INDEX `idx_chatbotConversations_customerId` ON `chatbotConversations` (`customerId`);--> statement-breakpoint
CREATE INDEX `idx_chatbotConversations_status` ON `chatbotConversations` (`status`);--> statement-breakpoint
CREATE INDEX `idx_chatbotMessages_conversationId` ON `chatbotMessages` (`conversationId`);--> statement-breakpoint
CREATE INDEX `idx_chatbotMessages_role` ON `chatbotMessages` (`role`);--> statement-breakpoint
CREATE INDEX `idx_customerResponseMetrics_userId` ON `customerResponseMetrics` (`userId`);--> statement-breakpoint
CREATE INDEX `idx_customerResponseMetrics_customerId` ON `customerResponseMetrics` (`customerId`);--> statement-breakpoint
CREATE INDEX `idx_smartScheduleConfigs_userId` ON `smartScheduleConfigs` (`userId`);