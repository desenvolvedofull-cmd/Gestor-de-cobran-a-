CREATE TABLE `communicationLogs` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`customerId` int,
	`type` enum('whatsapp','email','sms') NOT NULL,
	`status` enum('pending','sent','failed','delivered','bounced') NOT NULL DEFAULT 'pending',
	`message` text NOT NULL,
	`recipient` varchar(255) NOT NULL,
	`externalId` varchar(255),
	`errorMessage` text,
	`sentAt` timestamp,
	`deliveredAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `communicationLogs_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `emailValidations` (
	`id` int AUTO_INCREMENT NOT NULL,
	`email` varchar(320) NOT NULL,
	`isValid` boolean NOT NULL DEFAULT true,
	`isDisposable` boolean NOT NULL DEFAULT false,
	`isBounced` boolean NOT NULL DEFAULT false,
	`bounceReason` varchar(255),
	`lastValidatedAt` timestamp,
	`lastBounceAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `emailValidations_id` PRIMARY KEY(`id`),
	CONSTRAINT `emailValidations_email_unique` UNIQUE(`email`)
);
--> statement-breakpoint
CREATE TABLE `smsMessages` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`customerId` int,
	`phoneNumber` varchar(20) NOT NULL,
	`message` text NOT NULL,
	`status` enum('pending','sent','failed','delivered','bounced') NOT NULL DEFAULT 'pending',
	`twilioSid` varchar(255),
	`errorMessage` text,
	`sentAt` timestamp,
	`deliveredAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `smsMessages_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `twilioConfigs` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`accountSid` varchar(255) NOT NULL,
	`authToken` text NOT NULL,
	`phoneNumber` varchar(20) NOT NULL,
	`isActive` boolean NOT NULL DEFAULT true,
	`isVerified` boolean NOT NULL DEFAULT false,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `twilioConfigs_id` PRIMARY KEY(`id`),
	CONSTRAINT `twilioConfigs_userId_unique` UNIQUE(`userId`)
);
--> statement-breakpoint
CREATE INDEX `idx_communicationLogs_userId` ON `communicationLogs` (`userId`);--> statement-breakpoint
CREATE INDEX `idx_communicationLogs_customerId` ON `communicationLogs` (`customerId`);--> statement-breakpoint
CREATE INDEX `idx_communicationLogs_type` ON `communicationLogs` (`type`);--> statement-breakpoint
CREATE INDEX `idx_communicationLogs_status` ON `communicationLogs` (`status`);--> statement-breakpoint
CREATE INDEX `idx_communicationLogs_createdAt` ON `communicationLogs` (`createdAt`);--> statement-breakpoint
CREATE INDEX `idx_emailValidations_email` ON `emailValidations` (`email`);--> statement-breakpoint
CREATE INDEX `idx_emailValidations_isValid` ON `emailValidations` (`isValid`);--> statement-breakpoint
CREATE INDEX `idx_emailValidations_isDisposable` ON `emailValidations` (`isDisposable`);--> statement-breakpoint
CREATE INDEX `idx_emailValidations_isBounced` ON `emailValidations` (`isBounced`);--> statement-breakpoint
CREATE INDEX `idx_smsMessages_userId` ON `smsMessages` (`userId`);--> statement-breakpoint
CREATE INDEX `idx_smsMessages_customerId` ON `smsMessages` (`customerId`);--> statement-breakpoint
CREATE INDEX `idx_smsMessages_status` ON `smsMessages` (`status`);--> statement-breakpoint
CREATE INDEX `idx_smsMessages_createdAt` ON `smsMessages` (`createdAt`);--> statement-breakpoint
CREATE INDEX `idx_twilioConfigs_userId` ON `twilioConfigs` (`userId`);