CREATE TABLE `automationExecutions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`automationRuleId` int NOT NULL,
	`debtId` int NOT NULL,
	`customerId` int NOT NULL,
	`scheduledMessageId` int,
	`executedAt` timestamp,
	`status` enum('pending','executed','skipped','failed') NOT NULL DEFAULT 'pending',
	`errorMessage` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `automationExecutions_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `automationRules` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`name` varchar(255) NOT NULL,
	`description` text,
	`triggerType` enum('days_before_due','days_after_due','on_payment','on_customer_created','on_debt_created','custom_date') NOT NULL,
	`triggerDays` int,
	`messageTemplateId` int NOT NULL,
	`messageType` enum('whatsapp','email','both') NOT NULL DEFAULT 'whatsapp',
	`isActive` boolean NOT NULL DEFAULT true,
	`applyToAllCustomers` boolean NOT NULL DEFAULT true,
	`customerFilter` text,
	`maxRetries` int NOT NULL DEFAULT 3,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `automationRules_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE INDEX `idx_automationExecutions_automationRuleId` ON `automationExecutions` (`automationRuleId`);--> statement-breakpoint
CREATE INDEX `idx_automationExecutions_debtId` ON `automationExecutions` (`debtId`);--> statement-breakpoint
CREATE INDEX `idx_automationExecutions_status` ON `automationExecutions` (`status`);--> statement-breakpoint
CREATE INDEX `idx_automationRules_userId` ON `automationRules` (`userId`);--> statement-breakpoint
CREATE INDEX `idx_automationRules_triggerType` ON `automationRules` (`triggerType`);