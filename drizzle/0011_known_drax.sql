CREATE TABLE `automationMetrics` (
	`id` int AUTO_INCREMENT NOT NULL,
	`automationRuleId` int NOT NULL,
	`totalExecutions` int NOT NULL DEFAULT 0,
	`successfulExecutions` int NOT NULL DEFAULT 0,
	`failedExecutions` int NOT NULL DEFAULT 0,
	`skippedExecutions` int NOT NULL DEFAULT 0,
	`averageExecutionTime` int NOT NULL DEFAULT 0,
	`lastExecutedAt` timestamp,
	`successRate` int NOT NULL DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `automationMetrics_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `templateVariables` (
	`id` int AUTO_INCREMENT NOT NULL,
	`messageTemplateId` int NOT NULL,
	`variableName` varchar(100) NOT NULL,
	`variableKey` varchar(100) NOT NULL,
	`description` text,
	`dataType` enum('string','number','date','currency') NOT NULL DEFAULT 'string',
	`defaultValue` varchar(500),
	`isRequired` boolean NOT NULL DEFAULT false,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `templateVariables_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `webhookConfigs` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`name` varchar(255) NOT NULL,
	`url` varchar(2048) NOT NULL,
	`secret` varchar(255) NOT NULL,
	`eventTypes` text NOT NULL,
	`isActive` boolean NOT NULL DEFAULT true,
	`retryCount` int NOT NULL DEFAULT 3,
	`retryDelay` int NOT NULL DEFAULT 300,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `webhookConfigs_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `webhookLogs` (
	`id` int AUTO_INCREMENT NOT NULL,
	`webhookConfigId` int NOT NULL,
	`eventType` varchar(100) NOT NULL,
	`payload` text NOT NULL,
	`statusCode` int,
	`responseBody` text,
	`errorMessage` text,
	`retryAttempt` int NOT NULL DEFAULT 0,
	`nextRetryAt` timestamp,
	`status` enum('pending','success','failed','retrying') NOT NULL DEFAULT 'pending',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `webhookLogs_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE INDEX `idx_automationMetrics_automationRuleId` ON `automationMetrics` (`automationRuleId`);--> statement-breakpoint
CREATE INDEX `idx_templateVariables_messageTemplateId` ON `templateVariables` (`messageTemplateId`);--> statement-breakpoint
CREATE INDEX `idx_webhookConfigs_userId` ON `webhookConfigs` (`userId`);--> statement-breakpoint
CREATE INDEX `idx_webhookLogs_webhookConfigId` ON `webhookLogs` (`webhookConfigId`);--> statement-breakpoint
CREATE INDEX `idx_webhookLogs_status` ON `webhookLogs` (`status`);--> statement-breakpoint
CREATE INDEX `idx_webhookLogs_createdAt` ON `webhookLogs` (`createdAt`);