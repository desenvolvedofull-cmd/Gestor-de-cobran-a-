CREATE TABLE `stripeCustomers` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`stripeCustomerId` varchar(255) NOT NULL,
	`email` varchar(320) NOT NULL,
	`name` varchar(255),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `stripeCustomers_id` PRIMARY KEY(`id`),
	CONSTRAINT `stripeCustomers_userId_unique` UNIQUE(`userId`),
	CONSTRAINT `stripeCustomers_stripeCustomerId_unique` UNIQUE(`stripeCustomerId`)
);
--> statement-breakpoint
CREATE TABLE `stripeInvoices` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`stripeInvoiceId` varchar(255) NOT NULL,
	`stripeSubscriptionId` varchar(255),
	`amount` int NOT NULL,
	`currency` varchar(3) NOT NULL DEFAULT 'usd',
	`status` enum('draft','open','paid','uncollectible','void') NOT NULL,
	`paidAt` timestamp,
	`dueDate` timestamp,
	`invoiceUrl` varchar(500),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `stripeInvoices_id` PRIMARY KEY(`id`),
	CONSTRAINT `stripeInvoices_stripeInvoiceId_unique` UNIQUE(`stripeInvoiceId`)
);
--> statement-breakpoint
CREATE TABLE `stripePayments` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`stripePaymentIntentId` varchar(255) NOT NULL,
	`stripePriceId` varchar(255),
	`amount` int NOT NULL,
	`currency` varchar(3) NOT NULL DEFAULT 'usd',
	`status` enum('requires_payment_method','requires_confirmation','requires_action','processing','requires_capture','canceled','succeeded') NOT NULL,
	`receiptUrl` varchar(500),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `stripePayments_id` PRIMARY KEY(`id`),
	CONSTRAINT `stripePayments_stripePaymentIntentId_unique` UNIQUE(`stripePaymentIntentId`)
);
--> statement-breakpoint
CREATE TABLE `stripePrices` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`stripePriceId` varchar(255) NOT NULL,
	`stripeProductId` varchar(255) NOT NULL,
	`amount` int NOT NULL,
	`currency` varchar(3) NOT NULL DEFAULT 'usd',
	`interval` enum('one_time','month','year') NOT NULL,
	`intervalCount` int NOT NULL DEFAULT 1,
	`trialDays` int,
	`description` text,
	`isActive` boolean NOT NULL DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `stripePrices_id` PRIMARY KEY(`id`),
	CONSTRAINT `stripePrices_stripePriceId_unique` UNIQUE(`stripePriceId`)
);
--> statement-breakpoint
CREATE TABLE `stripeProducts` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`stripeProductId` varchar(255) NOT NULL,
	`name` varchar(255) NOT NULL,
	`description` text,
	`imageUrl` varchar(500),
	`isActive` boolean NOT NULL DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `stripeProducts_id` PRIMARY KEY(`id`),
	CONSTRAINT `stripeProducts_stripeProductId_unique` UNIQUE(`stripeProductId`)
);
--> statement-breakpoint
CREATE TABLE `stripeSubscriptions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`stripeSubscriptionId` varchar(255) NOT NULL,
	`stripePriceId` varchar(255) NOT NULL,
	`status` enum('active','past_due','unpaid','canceled','incomplete','incomplete_expired') NOT NULL,
	`currentPeriodStart` timestamp,
	`currentPeriodEnd` timestamp,
	`canceledAt` timestamp,
	`cancelAtPeriodEnd` boolean NOT NULL DEFAULT false,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `stripeSubscriptions_id` PRIMARY KEY(`id`),
	CONSTRAINT `stripeSubscriptions_stripeSubscriptionId_unique` UNIQUE(`stripeSubscriptionId`)
);
--> statement-breakpoint
CREATE INDEX `idx_stripeCustomers_userId` ON `stripeCustomers` (`userId`);--> statement-breakpoint
CREATE INDEX `idx_stripeCustomers_stripeCustomerId` ON `stripeCustomers` (`stripeCustomerId`);--> statement-breakpoint
CREATE INDEX `idx_stripeInvoices_userId` ON `stripeInvoices` (`userId`);--> statement-breakpoint
CREATE INDEX `idx_stripeInvoices_stripeInvoiceId` ON `stripeInvoices` (`stripeInvoiceId`);--> statement-breakpoint
CREATE INDEX `idx_stripeInvoices_status` ON `stripeInvoices` (`status`);--> statement-breakpoint
CREATE INDEX `idx_stripePayments_userId` ON `stripePayments` (`userId`);--> statement-breakpoint
CREATE INDEX `idx_stripePayments_stripePaymentIntentId` ON `stripePayments` (`stripePaymentIntentId`);--> statement-breakpoint
CREATE INDEX `idx_stripePayments_status` ON `stripePayments` (`status`);--> statement-breakpoint
CREATE INDEX `idx_stripePrices_userId` ON `stripePrices` (`userId`);--> statement-breakpoint
CREATE INDEX `idx_stripePrices_stripePriceId` ON `stripePrices` (`stripePriceId`);--> statement-breakpoint
CREATE INDEX `idx_stripeProducts_userId` ON `stripeProducts` (`userId`);--> statement-breakpoint
CREATE INDEX `idx_stripeProducts_stripeProductId` ON `stripeProducts` (`stripeProductId`);--> statement-breakpoint
CREATE INDEX `idx_stripeSubscriptions_userId` ON `stripeSubscriptions` (`userId`);--> statement-breakpoint
CREATE INDEX `idx_stripeSubscriptions_stripeSubscriptionId` ON `stripeSubscriptions` (`stripeSubscriptionId`);--> statement-breakpoint
CREATE INDEX `idx_stripeSubscriptions_status` ON `stripeSubscriptions` (`status`);