ALTER TABLE `scheduledMessages` ADD `retryCount` int DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE `scheduledMessages` ADD `maxRetries` int DEFAULT 3 NOT NULL;--> statement-breakpoint
ALTER TABLE `scheduledMessages` ADD `nextRetryAt` timestamp;