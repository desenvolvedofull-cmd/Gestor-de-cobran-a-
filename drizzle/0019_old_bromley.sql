CREATE TABLE `smsTemplates` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`name` varchar(255) NOT NULL,
	`description` text,
	`content` text NOT NULL,
	`templateType` enum('first_notification','second_notification','expiration_warning','payment_confirmation','custom') NOT NULL DEFAULT 'custom',
	`variables` text,
	`isActive` boolean NOT NULL DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `smsTemplates_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `twilioWebhookLogs` (
	`id` int AUTO_INCREMENT NOT NULL,
	`smsMessageId` int,
	`messageStatus` varchar(50),
	`twilioSid` varchar(255),
	`errorCode` varchar(50),
	`errorMessage` text,
	`rawPayload` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `twilioWebhookLogs_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE INDEX `idx_smsTemplates_userId` ON `smsTemplates` (`userId`);--> statement-breakpoint
CREATE INDEX `idx_smsTemplates_templateType` ON `smsTemplates` (`templateType`);--> statement-breakpoint
CREATE INDEX `idx_smsTemplates_isActive` ON `smsTemplates` (`isActive`);--> statement-breakpoint
CREATE INDEX `idx_twilioWebhookLogs_smsMessageId` ON `twilioWebhookLogs` (`smsMessageId`);--> statement-breakpoint
CREATE INDEX `idx_twilioWebhookLogs_messageStatus` ON `twilioWebhookLogs` (`messageStatus`);--> statement-breakpoint
CREATE INDEX `idx_twilioWebhookLogs_createdAt` ON `twilioWebhookLogs` (`createdAt`);