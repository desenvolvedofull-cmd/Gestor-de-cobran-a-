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
CREATE TABLE `admins` (
	`id` int AUTO_INCREMENT NOT NULL,
	`email` varchar(320) NOT NULL,
	`passwordHash` varchar(255) NOT NULL,
	`name` varchar(255) NOT NULL,
	`isActive` boolean NOT NULL DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	`lastLogin` timestamp,
	CONSTRAINT `admins_id` PRIMARY KEY(`id`),
	CONSTRAINT `admins_email_unique` UNIQUE(`email`)
);
--> statement-breakpoint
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
CREATE TABLE `customerSegments` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`name` varchar(255) NOT NULL,
	`description` text,
	`rules` text NOT NULL,
	`customerCount` int NOT NULL DEFAULT 0,
	`isActive` boolean NOT NULL DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `customerSegments_id` PRIMARY KEY(`id`)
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
CREATE TABLE `delayedNotificationConfigs` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`isEnabled` boolean NOT NULL DEFAULT false,
	`delayDays` int NOT NULL DEFAULT 7,
	`notificationType` enum('dashboard','email','both') NOT NULL DEFAULT 'dashboard',
	`sendToEmail` boolean NOT NULL DEFAULT false,
	`emailAddress` varchar(320),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `delayedNotificationConfigs_id` PRIMARY KEY(`id`),
	CONSTRAINT `delayedNotificationConfigs_userId_unique` UNIQUE(`userId`)
);
--> statement-breakpoint
CREATE TABLE `delayedNotifications` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`debtId` int NOT NULL,
	`customerId` int NOT NULL,
	`daysOverdue` int NOT NULL,
	`notificationStatus` enum('pending','sent','read','dismissed') NOT NULL DEFAULT 'pending',
	`notificationType` enum('dashboard','email','both') NOT NULL DEFAULT 'dashboard',
	`title` varchar(255) NOT NULL,
	`message` text NOT NULL,
	`debtAmount` int NOT NULL,
	`customerName` varchar(255) NOT NULL,
	`customerPhone` varchar(20),
	`dueDate` timestamp NOT NULL,
	`readAt` timestamp,
	`sentAt` timestamp,
	`emailSentAt` timestamp,
	`dismissedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `delayedNotifications_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `emailConfigs` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`smtpHost` varchar(255) NOT NULL,
	`smtpPort` int NOT NULL,
	`smtpUser` varchar(255) NOT NULL,
	`smtpPassword` text NOT NULL,
	`fromEmail` varchar(320) NOT NULL,
	`fromName` varchar(255),
	`isActive` boolean NOT NULL DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `emailConfigs_id` PRIMARY KEY(`id`),
	CONSTRAINT `emailConfigs_userId_unique` UNIQUE(`userId`)
);
--> statement-breakpoint
CREATE TABLE `emailMessages` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`customerId` int,
	`subject` varchar(255) NOT NULL,
	`body` text NOT NULL,
	`recipientEmail` varchar(320) NOT NULL,
	`status` enum('pending','sent','failed','bounced') NOT NULL DEFAULT 'pending',
	`sentAt` timestamp,
	`failureReason` text,
	`messageType` enum('manual','automated','template') NOT NULL DEFAULT 'manual',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `emailMessages_id` PRIMARY KEY(`id`)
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
CREATE TABLE `feedbackResponses` (
	`id` int AUTO_INCREMENT NOT NULL,
	`feedbackId` int NOT NULL,
	`adminId` int NOT NULL,
	`message` text NOT NULL,
	`isInternal` boolean NOT NULL DEFAULT false,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `feedbackResponses_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `feedbacks` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`subject` varchar(255) NOT NULL,
	`message` text NOT NULL,
	`category` enum('bug','feature_request','improvement','complaint','praise','other') NOT NULL DEFAULT 'other',
	`status` enum('new','read','in_progress','resolved','closed') NOT NULL DEFAULT 'new',
	`priority` enum('low','medium','high','urgent') NOT NULL DEFAULT 'medium',
	`attachmentUrl` varchar(500),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	`readAt` timestamp,
	`resolvedAt` timestamp,
	CONSTRAINT `feedbacks_id` PRIMARY KEY(`id`)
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
CREATE TABLE `notificationPreferences` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`emailNotifications` boolean NOT NULL DEFAULT true,
	`whatsappNotifications` boolean NOT NULL DEFAULT true,
	`pushNotifications` boolean NOT NULL DEFAULT true,
	`notifyNewCustomer` boolean NOT NULL DEFAULT true,
	`notifyNewDebt` boolean NOT NULL DEFAULT true,
	`notifyOverdueDebt` boolean NOT NULL DEFAULT true,
	`notifyPaymentReceived` boolean NOT NULL DEFAULT true,
	`notifyMessageReceived` boolean NOT NULL DEFAULT true,
	`notifyScheduledMessage` boolean NOT NULL DEFAULT false,
	`quietHoursStart` varchar(5),
	`quietHoursEnd` varchar(5),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `notificationPreferences_id` PRIMARY KEY(`id`),
	CONSTRAINT `notificationPreferences_userId_unique` UNIQUE(`userId`)
);
--> statement-breakpoint
CREATE TABLE `notifications` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`type` enum('info','success','warning','error','payment','overdue','customer','system') NOT NULL,
	`title` varchar(255) NOT NULL,
	`message` text NOT NULL,
	`icon` varchar(50),
	`actionUrl` varchar(500),
	`actionLabel` varchar(100),
	`relatedEntityType` varchar(100),
	`relatedEntityId` int,
	`isRead` boolean NOT NULL DEFAULT false,
	`readAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `notifications_id` PRIMARY KEY(`id`)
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
	`debtId` int,
	`customerId` int NOT NULL,
	`messageTemplateId` int,
	`phoneNumber` varchar(20) NOT NULL,
	`messageType` enum('whatsapp','email') NOT NULL DEFAULT 'whatsapp',
	`subject` varchar(255),
	`body` text NOT NULL,
	`scheduledFor` timestamp NOT NULL,
	`status` enum('pending','sent','failed','cancelled') NOT NULL DEFAULT 'pending',
	`sentAt` timestamp,
	`errorMessage` text,
	`whatsappMessageId` varchar(255),
	`retryCount` int NOT NULL DEFAULT 0,
	`maxRetries` int NOT NULL DEFAULT 3,
	`nextRetryAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `scheduledMessages_id` PRIMARY KEY(`id`)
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
CREATE TABLE `segmentMembers` (
	`id` int AUTO_INCREMENT NOT NULL,
	`segmentId` int NOT NULL,
	`customerId` int NOT NULL,
	`addedAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `segmentMembers_id` PRIMARY KEY(`id`)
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
CREATE TABLE `systemNotifications` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`title` varchar(255) NOT NULL,
	`message` text NOT NULL,
	`type` enum('info','success','warning','error','update') NOT NULL DEFAULT 'info',
	`icon` varchar(100),
	`actionUrl` varchar(500),
	`actionLabel` varchar(100),
	`isRead` boolean NOT NULL DEFAULT false,
	`readAt` timestamp,
	`expiresAt` timestamp,
	`createdBy` int,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `systemNotifications_id` PRIMARY KEY(`id`)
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
CREATE TABLE `testNotifications` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`abTestId` int NOT NULL,
	`type` enum('test_started','test_completed','winner_identified','significance_reached') NOT NULL,
	`title` varchar(255) NOT NULL,
	`message` text NOT NULL,
	`isRead` boolean NOT NULL DEFAULT false,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `testNotifications_id` PRIMARY KEY(`id`)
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
ALTER TABLE `systemUsers` MODIFY COLUMN `passwordHash` varchar(255) NOT NULL;--> statement-breakpoint
ALTER TABLE `systemUsers` MODIFY COLUMN `name` varchar(255) NOT NULL;--> statement-breakpoint
ALTER TABLE `systemUsers` MODIFY COLUMN `role` enum('user','manager','supervisor') NOT NULL DEFAULT 'user';--> statement-breakpoint
CREATE INDEX `idx_abTestResults_abTestId` ON `abTestResults` (`abTestId`);--> statement-breakpoint
CREATE INDEX `idx_abTestResults_templateId` ON `abTestResults` (`templateId`);--> statement-breakpoint
CREATE INDEX `idx_abTests_userId` ON `abTests` (`userId`);--> statement-breakpoint
CREATE INDEX `idx_abTests_status` ON `abTests` (`status`);--> statement-breakpoint
CREATE INDEX `idx_activeSessions_userId` ON `activeSessions` (`userId`);--> statement-breakpoint
CREATE INDEX `idx_activeSessions_sessionToken` ON `activeSessions` (`sessionToken`);--> statement-breakpoint
CREATE INDEX `idx_activeSessions_expiresAt` ON `activeSessions` (`expiresAt`);--> statement-breakpoint
CREATE INDEX `idx_admins_email` ON `admins` (`email`);--> statement-breakpoint
CREATE INDEX `idx_auditLogs_userId` ON `auditLogs` (`userId`);--> statement-breakpoint
CREATE INDEX `idx_auditLogs_createdAt` ON `auditLogs` (`createdAt`);--> statement-breakpoint
CREATE INDEX `idx_autoResponseExecutions_ruleId` ON `autoResponseExecutions` (`ruleId`);--> statement-breakpoint
CREATE INDEX `idx_autoResponseExecutions_conversationId` ON `autoResponseExecutions` (`conversationId`);--> statement-breakpoint
CREATE INDEX `idx_autoResponseExecutions_actionExecuted` ON `autoResponseExecutions` (`actionExecuted`);--> statement-breakpoint
CREATE INDEX `idx_autoResponseRules_userId` ON `autoResponseRules` (`userId`);--> statement-breakpoint
CREATE INDEX `idx_autoResponseRules_isActive` ON `autoResponseRules` (`isActive`);--> statement-breakpoint
CREATE INDEX `idx_automationExecutions_automationRuleId` ON `automationExecutions` (`automationRuleId`);--> statement-breakpoint
CREATE INDEX `idx_automationExecutions_debtId` ON `automationExecutions` (`debtId`);--> statement-breakpoint
CREATE INDEX `idx_automationExecutions_status` ON `automationExecutions` (`status`);--> statement-breakpoint
CREATE INDEX `idx_automationMetrics_automationRuleId` ON `automationMetrics` (`automationRuleId`);--> statement-breakpoint
CREATE INDEX `idx_automationRules_userId` ON `automationRules` (`userId`);--> statement-breakpoint
CREATE INDEX `idx_automationRules_triggerType` ON `automationRules` (`triggerType`);--> statement-breakpoint
CREATE INDEX `idx_chatbotConfigs_userId` ON `chatbotConfigs` (`userId`);--> statement-breakpoint
CREATE INDEX `idx_chatbotConversations_userId` ON `chatbotConversations` (`userId`);--> statement-breakpoint
CREATE INDEX `idx_chatbotConversations_customerId` ON `chatbotConversations` (`customerId`);--> statement-breakpoint
CREATE INDEX `idx_chatbotConversations_status` ON `chatbotConversations` (`status`);--> statement-breakpoint
CREATE INDEX `idx_chatbotMessages_conversationId` ON `chatbotMessages` (`conversationId`);--> statement-breakpoint
CREATE INDEX `idx_chatbotMessages_role` ON `chatbotMessages` (`role`);--> statement-breakpoint
CREATE INDEX `idx_collectionRules_userId` ON `collectionRules` (`userId`);--> statement-breakpoint
CREATE INDEX `idx_communicationLogs_userId` ON `communicationLogs` (`userId`);--> statement-breakpoint
CREATE INDEX `idx_communicationLogs_customerId` ON `communicationLogs` (`customerId`);--> statement-breakpoint
CREATE INDEX `idx_communicationLogs_type` ON `communicationLogs` (`type`);--> statement-breakpoint
CREATE INDEX `idx_communicationLogs_status` ON `communicationLogs` (`status`);--> statement-breakpoint
CREATE INDEX `idx_communicationLogs_createdAt` ON `communicationLogs` (`createdAt`);--> statement-breakpoint
CREATE INDEX `idx_conversionMetrics_automationRuleId` ON `conversionMetrics` (`automationRuleId`);--> statement-breakpoint
CREATE INDEX `idx_conversionMetrics_messageTemplateId` ON `conversionMetrics` (`messageTemplateId`);--> statement-breakpoint
CREATE INDEX `idx_conversionMetrics_period` ON `conversionMetrics` (`periodStart`,`periodEnd`);--> statement-breakpoint
CREATE INDEX `idx_customerResponseMetrics_userId` ON `customerResponseMetrics` (`userId`);--> statement-breakpoint
CREATE INDEX `idx_customerResponseMetrics_customerId` ON `customerResponseMetrics` (`customerId`);--> statement-breakpoint
CREATE INDEX `idx_customerSegments_userId` ON `customerSegments` (`userId`);--> statement-breakpoint
CREATE INDEX `idx_customerSegments_isActive` ON `customerSegments` (`isActive`);--> statement-breakpoint
CREATE INDEX `idx_customers_userId` ON `customers` (`userId`);--> statement-breakpoint
CREATE INDEX `idx_customers_cpfCnpj` ON `customers` (`cpfCnpj`);--> statement-breakpoint
CREATE INDEX `idx_debts_userId` ON `debts` (`userId`);--> statement-breakpoint
CREATE INDEX `idx_debts_customerId` ON `debts` (`customerId`);--> statement-breakpoint
CREATE INDEX `idx_debts_status` ON `debts` (`status`);--> statement-breakpoint
CREATE INDEX `idx_delayedNotificationConfigs_userId` ON `delayedNotificationConfigs` (`userId`);--> statement-breakpoint
CREATE INDEX `idx_delayedNotifications_userId` ON `delayedNotifications` (`userId`);--> statement-breakpoint
CREATE INDEX `idx_delayedNotifications_debtId` ON `delayedNotifications` (`debtId`);--> statement-breakpoint
CREATE INDEX `idx_delayedNotifications_customerId` ON `delayedNotifications` (`customerId`);--> statement-breakpoint
CREATE INDEX `idx_delayedNotifications_notificationStatus` ON `delayedNotifications` (`notificationStatus`);--> statement-breakpoint
CREATE INDEX `idx_delayedNotifications_createdAt` ON `delayedNotifications` (`createdAt`);--> statement-breakpoint
CREATE INDEX `idx_emailConfigs_userId` ON `emailConfigs` (`userId`);--> statement-breakpoint
CREATE INDEX `idx_emailMessages_userId` ON `emailMessages` (`userId`);--> statement-breakpoint
CREATE INDEX `idx_emailMessages_customerId` ON `emailMessages` (`customerId`);--> statement-breakpoint
CREATE INDEX `idx_emailMessages_status` ON `emailMessages` (`status`);--> statement-breakpoint
CREATE INDEX `idx_emailValidations_email` ON `emailValidations` (`email`);--> statement-breakpoint
CREATE INDEX `idx_emailValidations_isValid` ON `emailValidations` (`isValid`);--> statement-breakpoint
CREATE INDEX `idx_emailValidations_isDisposable` ON `emailValidations` (`isDisposable`);--> statement-breakpoint
CREATE INDEX `idx_emailValidations_isBounced` ON `emailValidations` (`isBounced`);--> statement-breakpoint
CREATE INDEX `idx_favoritedLeads_userId` ON `favoritedLeads` (`userId`);--> statement-breakpoint
CREATE INDEX `idx_favoritedLeads_status` ON `favoritedLeads` (`status`);--> statement-breakpoint
CREATE INDEX `idx_favoritedLeads_createdAt` ON `favoritedLeads` (`createdAt`);--> statement-breakpoint
CREATE INDEX `idx_feedbackResponses_feedbackId` ON `feedbackResponses` (`feedbackId`);--> statement-breakpoint
CREATE INDEX `idx_feedbackResponses_adminId` ON `feedbackResponses` (`adminId`);--> statement-breakpoint
CREATE INDEX `idx_feedbacks_userId` ON `feedbacks` (`userId`);--> statement-breakpoint
CREATE INDEX `idx_feedbacks_status` ON `feedbacks` (`status`);--> statement-breakpoint
CREATE INDEX `idx_feedbacks_createdAt` ON `feedbacks` (`createdAt`);--> statement-breakpoint
CREATE INDEX `idx_messageTemplates_userId` ON `messageTemplates` (`userId`);--> statement-breakpoint
CREATE INDEX `idx_messages_userId` ON `messages` (`userId`);--> statement-breakpoint
CREATE INDEX `idx_messages_customerId` ON `messages` (`customerId`);--> statement-breakpoint
CREATE INDEX `idx_messages_debtId` ON `messages` (`debtId`);--> statement-breakpoint
CREATE INDEX `idx_notificationPreferences_userId` ON `notificationPreferences` (`userId`);--> statement-breakpoint
CREATE INDEX `idx_notifications_userId` ON `notifications` (`userId`);--> statement-breakpoint
CREATE INDEX `idx_notifications_isRead` ON `notifications` (`isRead`);--> statement-breakpoint
CREATE INDEX `idx_notifications_createdAt` ON `notifications` (`createdAt`);--> statement-breakpoint
CREATE INDEX `idx_paymentLinks_userId` ON `paymentLinks` (`userId`);--> statement-breakpoint
CREATE INDEX `idx_paymentLinks_debtId` ON `paymentLinks` (`debtId`);--> statement-breakpoint
CREATE INDEX `idx_scheduledMessages_userId` ON `scheduledMessages` (`userId`);--> statement-breakpoint
CREATE INDEX `idx_scheduledMessages_status` ON `scheduledMessages` (`status`);--> statement-breakpoint
CREATE INDEX `idx_scheduledMessages_scheduledFor` ON `scheduledMessages` (`scheduledFor`);--> statement-breakpoint
CREATE INDEX `idx_scheduledMessages_phoneNumber` ON `scheduledMessages` (`phoneNumber`);--> statement-breakpoint
CREATE INDEX `idx_searchHistory_userId` ON `searchHistory` (`userId`);--> statement-breakpoint
CREATE INDEX `idx_searchHistory_createdAt` ON `searchHistory` (`createdAt`);--> statement-breakpoint
CREATE INDEX `idx_segmentMembers_segmentId` ON `segmentMembers` (`segmentId`);--> statement-breakpoint
CREATE INDEX `idx_segmentMembers_customerId` ON `segmentMembers` (`customerId`);--> statement-breakpoint
CREATE INDEX `idx_segmentMembers_unique` ON `segmentMembers` (`segmentId`,`customerId`);--> statement-breakpoint
CREATE INDEX `idx_smartScheduleConfigs_userId` ON `smartScheduleConfigs` (`userId`);--> statement-breakpoint
CREATE INDEX `idx_smsMessages_userId` ON `smsMessages` (`userId`);--> statement-breakpoint
CREATE INDEX `idx_smsMessages_customerId` ON `smsMessages` (`customerId`);--> statement-breakpoint
CREATE INDEX `idx_smsMessages_status` ON `smsMessages` (`status`);--> statement-breakpoint
CREATE INDEX `idx_smsMessages_createdAt` ON `smsMessages` (`createdAt`);--> statement-breakpoint
CREATE INDEX `idx_smsTemplates_userId` ON `smsTemplates` (`userId`);--> statement-breakpoint
CREATE INDEX `idx_smsTemplates_templateType` ON `smsTemplates` (`templateType`);--> statement-breakpoint
CREATE INDEX `idx_smsTemplates_isActive` ON `smsTemplates` (`isActive`);--> statement-breakpoint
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
CREATE INDEX `idx_stripeSubscriptions_status` ON `stripeSubscriptions` (`status`);--> statement-breakpoint
CREATE INDEX `idx_systemNotifications_userId` ON `systemNotifications` (`userId`);--> statement-breakpoint
CREATE INDEX `idx_systemNotifications_isRead` ON `systemNotifications` (`isRead`);--> statement-breakpoint
CREATE INDEX `idx_systemNotifications_createdAt` ON `systemNotifications` (`createdAt`);--> statement-breakpoint
CREATE INDEX `idx_systemNotifications_expiresAt` ON `systemNotifications` (`expiresAt`);--> statement-breakpoint
CREATE INDEX `idx_templateVariables_messageTemplateId` ON `templateVariables` (`messageTemplateId`);--> statement-breakpoint
CREATE INDEX `idx_testNotifications_userId` ON `testNotifications` (`userId`);--> statement-breakpoint
CREATE INDEX `idx_testNotifications_abTestId` ON `testNotifications` (`abTestId`);--> statement-breakpoint
CREATE INDEX `idx_testNotifications_isRead` ON `testNotifications` (`isRead`);--> statement-breakpoint
CREATE INDEX `idx_twilioConfigs_userId` ON `twilioConfigs` (`userId`);--> statement-breakpoint
CREATE INDEX `idx_twilioWebhookLogs_smsMessageId` ON `twilioWebhookLogs` (`smsMessageId`);--> statement-breakpoint
CREATE INDEX `idx_twilioWebhookLogs_messageStatus` ON `twilioWebhookLogs` (`messageStatus`);--> statement-breakpoint
CREATE INDEX `idx_twilioWebhookLogs_createdAt` ON `twilioWebhookLogs` (`createdAt`);--> statement-breakpoint
CREATE INDEX `idx_userConfigs_userId` ON `userConfigs` (`userId`);--> statement-breakpoint
CREATE INDEX `idx_webhookConfigs_userId` ON `webhookConfigs` (`userId`);--> statement-breakpoint
CREATE INDEX `idx_webhookLogs_webhookConfigId` ON `webhookLogs` (`webhookConfigId`);--> statement-breakpoint
CREATE INDEX `idx_webhookLogs_status` ON `webhookLogs` (`status`);--> statement-breakpoint
CREATE INDEX `idx_webhookLogs_createdAt` ON `webhookLogs` (`createdAt`);--> statement-breakpoint
CREATE INDEX `idx_whatsappConfigs_userId` ON `whatsappConfigs` (`userId`);--> statement-breakpoint
CREATE INDEX `idx_whatsappMessages_whatsappConfigId` ON `whatsappMessages` (`whatsappConfigId`);--> statement-breakpoint
CREATE INDEX `idx_whatsappMessages_status` ON `whatsappMessages` (`status`);--> statement-breakpoint
CREATE INDEX `idx_whatsappMessages_recipientPhone` ON `whatsappMessages` (`recipientPhone`);--> statement-breakpoint
CREATE INDEX `idx_systemUsers_email` ON `systemUsers` (`email`);