CREATE TABLE `abTestResults` (
	`id` int AUTO_INCREMENT NOT NULL,
	`abTestId` int NOT NULL,
	`templateId` int NOT NULL,
	`totalSent` int NOT NULL DEFAULT 0,
	`totalDelivered` int NOT NULL DEFAULT 0,
	`totalRead` int NOT NULL DEFAULT 0,
	`totalResponded` int NOT NULL DEFAULT 0,
	`totalPaid` int NOT NULL DEFAULT 0,
	`totalRevenue` int NOT NULL DEFAULT 0,
	`conversionRate` int NOT NULL DEFAULT 0,
	`responseRate` int NOT NULL DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `abTestResults_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `abTests` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`name` varchar(255) NOT NULL,
	`description` text,
	`templateAId` int NOT NULL,
	`templateBId` int NOT NULL,
	`status` enum('running','paused','completed','archived') NOT NULL DEFAULT 'running',
	`splitPercentage` int NOT NULL DEFAULT 50,
	`startDate` timestamp NOT NULL,
	`endDate` timestamp,
	`winnerTemplateId` int,
	`pValue` int,
	`confidence` int NOT NULL DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `abTests_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `conversionMetrics` (
	`id` int AUTO_INCREMENT NOT NULL,
	`automationRuleId` int,
	`messageTemplateId` int,
	`totalSent` int NOT NULL DEFAULT 0,
	`totalDelivered` int NOT NULL DEFAULT 0,
	`totalRead` int NOT NULL DEFAULT 0,
	`totalResponded` int NOT NULL DEFAULT 0,
	`totalPaid` int NOT NULL DEFAULT 0,
	`totalRevenue` int NOT NULL DEFAULT 0,
	`conversionRate` int NOT NULL DEFAULT 0,
	`responseRate` int NOT NULL DEFAULT 0,
	`roi` int NOT NULL DEFAULT 0,
	`periodStart` timestamp NOT NULL,
	`periodEnd` timestamp NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `conversionMetrics_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `whatsappConfigs` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`phoneNumberId` varchar(255) NOT NULL,
	`accessToken` varchar(500) NOT NULL,
	`businessAccountId` varchar(255) NOT NULL,
	`phoneNumber` varchar(20) NOT NULL,
	`displayName` varchar(255) NOT NULL,
	`isActive` boolean NOT NULL DEFAULT true,
	`webhookVerifyToken` varchar(255) NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `whatsappConfigs_id` PRIMARY KEY(`id`),
	CONSTRAINT `whatsappConfigs_phoneNumberId_unique` UNIQUE(`phoneNumberId`)
);
--> statement-breakpoint
CREATE TABLE `whatsappMessages` (
	`id` int AUTO_INCREMENT NOT NULL,
	`whatsappConfigId` int NOT NULL,
	`scheduledMessageId` int,
	`recipientPhone` varchar(20) NOT NULL,
	`messageBody` text NOT NULL,
	`messageType` enum('text','template','media') NOT NULL DEFAULT 'text',
	`waMessageId` varchar(255),
	`status` enum('pending','sent','delivered','read','failed') NOT NULL DEFAULT 'pending',
	`errorMessage` text,
	`sentAt` timestamp,
	`deliveredAt` timestamp,
	`readAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `whatsappMessages_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE INDEX `idx_abTestResults_abTestId` ON `abTestResults` (`abTestId`);--> statement-breakpoint
CREATE INDEX `idx_abTestResults_templateId` ON `abTestResults` (`templateId`);--> statement-breakpoint
CREATE INDEX `idx_abTests_userId` ON `abTests` (`userId`);--> statement-breakpoint
CREATE INDEX `idx_abTests_status` ON `abTests` (`status`);--> statement-breakpoint
CREATE INDEX `idx_conversionMetrics_automationRuleId` ON `conversionMetrics` (`automationRuleId`);--> statement-breakpoint
CREATE INDEX `idx_conversionMetrics_messageTemplateId` ON `conversionMetrics` (`messageTemplateId`);--> statement-breakpoint
CREATE INDEX `idx_conversionMetrics_period` ON `conversionMetrics` (`periodStart`,`periodEnd`);--> statement-breakpoint
CREATE INDEX `idx_whatsappConfigs_userId` ON `whatsappConfigs` (`userId`);--> statement-breakpoint
CREATE INDEX `idx_whatsappMessages_whatsappConfigId` ON `whatsappMessages` (`whatsappConfigId`);--> statement-breakpoint
CREATE INDEX `idx_whatsappMessages_status` ON `whatsappMessages` (`status`);--> statement-breakpoint
CREATE INDEX `idx_whatsappMessages_recipientPhone` ON `whatsappMessages` (`recipientPhone`);