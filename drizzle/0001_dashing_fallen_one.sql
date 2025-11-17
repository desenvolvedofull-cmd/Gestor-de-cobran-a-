CREATE TABLE `auditLogs` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`action` varchar(255) NOT NULL,
	`entityType` varchar(100) NOT NULL,
	`entityId` int,
	`changes` text,
	`ipAddress` varchar(45),
	`userAgent` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `auditLogs_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `collectionRules` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`name` varchar(255) NOT NULL,
	`description` text,
	`triggerType` enum('on_due_date','days_before_due','days_after_due','on_payment','manual') NOT NULL,
	`triggerDays` int,
	`messageTemplateId` int NOT NULL,
	`sequence` int NOT NULL,
	`isActive` boolean NOT NULL DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `collectionRules_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `customers` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`name` varchar(255) NOT NULL,
	`cpfCnpj` varchar(20) NOT NULL,
	`email` varchar(320),
	`whatsappPhone` varchar(20) NOT NULL,
	`status` enum('active','inactive','blocked') NOT NULL DEFAULT 'active',
	`notes` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `customers_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `debts` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`customerId` int NOT NULL,
	`description` varchar(255) NOT NULL,
	`amount` int NOT NULL,
	`dueDate` timestamp NOT NULL,
	`status` enum('open','negotiating','paid','overdue','cancelled') NOT NULL DEFAULT 'open',
	`paymentDate` timestamp,
	`paymentMethod` varchar(50),
	`notes` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `debts_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `messageTemplates` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`name` varchar(255) NOT NULL,
	`content` text NOT NULL,
	`variables` text,
	`type` enum('greeting','reminder','alert','negotiation','payment_link','custom') NOT NULL DEFAULT 'custom',
	`isActive` boolean NOT NULL DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `messageTemplates_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `messages` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`customerId` int NOT NULL,
	`debtId` int,
	`direction` enum('sent','received') NOT NULL,
	`content` text NOT NULL,
	`whatsappMessageId` varchar(255),
	`status` enum('pending','sent','delivered','read','failed') NOT NULL DEFAULT 'pending',
	`mediaUrl` varchar(500),
	`mediaType` varchar(50),
	`responseKeywords` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `messages_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `paymentLinks` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`debtId` int NOT NULL,
	`customerId` int NOT NULL,
	`externalId` varchar(255) NOT NULL,
	`provider` enum('mercado_pago','pagseguro','other') NOT NULL,
	`url` varchar(500) NOT NULL,
	`status` enum('pending','completed','expired','cancelled') NOT NULL DEFAULT 'pending',
	`expiresAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `paymentLinks_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `scheduledMessages` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`debtId` int NOT NULL,
	`customerId` int NOT NULL,
	`messageTemplateId` int NOT NULL,
	`scheduledFor` timestamp NOT NULL,
	`status` enum('pending','sent','failed','cancelled') NOT NULL DEFAULT 'pending',
	`sentAt` timestamp,
	`errorMessage` text,
	`whatsappMessageId` varchar(255),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `scheduledMessages_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `userConfigs` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`whatsappApiKey` varchar(500),
	`whatsappPhoneNumberId` varchar(255),
	`whatsappBusinessAccountId` varchar(255),
	`mercadoPagoAccessToken` varchar(500),
	`pagSeguroToken` varchar(500),
	`notificationEmail` varchar(320),
	`autoSendMessages` boolean NOT NULL DEFAULT true,
	`timezone` varchar(50) NOT NULL DEFAULT 'America/Sao_Paulo',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `userConfigs_id` PRIMARY KEY(`id`),
	CONSTRAINT `userConfigs_userId_unique` UNIQUE(`userId`)
);
--> statement-breakpoint
CREATE INDEX `idx_auditLogs_userId` ON `auditLogs` (`userId`);--> statement-breakpoint
CREATE INDEX `idx_auditLogs_createdAt` ON `auditLogs` (`createdAt`);--> statement-breakpoint
CREATE INDEX `idx_collectionRules_userId` ON `collectionRules` (`userId`);--> statement-breakpoint
CREATE INDEX `idx_customers_userId` ON `customers` (`userId`);--> statement-breakpoint
CREATE INDEX `idx_customers_cpfCnpj` ON `customers` (`cpfCnpj`);--> statement-breakpoint
CREATE INDEX `idx_debts_userId` ON `debts` (`userId`);--> statement-breakpoint
CREATE INDEX `idx_debts_customerId` ON `debts` (`customerId`);--> statement-breakpoint
CREATE INDEX `idx_debts_status` ON `debts` (`status`);--> statement-breakpoint
CREATE INDEX `idx_messageTemplates_userId` ON `messageTemplates` (`userId`);--> statement-breakpoint
CREATE INDEX `idx_messages_userId` ON `messages` (`userId`);--> statement-breakpoint
CREATE INDEX `idx_messages_customerId` ON `messages` (`customerId`);--> statement-breakpoint
CREATE INDEX `idx_messages_debtId` ON `messages` (`debtId`);--> statement-breakpoint
CREATE INDEX `idx_paymentLinks_userId` ON `paymentLinks` (`userId`);--> statement-breakpoint
CREATE INDEX `idx_paymentLinks_debtId` ON `paymentLinks` (`debtId`);--> statement-breakpoint
CREATE INDEX `idx_scheduledMessages_userId` ON `scheduledMessages` (`userId`);--> statement-breakpoint
CREATE INDEX `idx_scheduledMessages_status` ON `scheduledMessages` (`status`);--> statement-breakpoint
CREATE INDEX `idx_scheduledMessages_scheduledFor` ON `scheduledMessages` (`scheduledFor`);--> statement-breakpoint
CREATE INDEX `idx_userConfigs_userId` ON `userConfigs` (`userId`);