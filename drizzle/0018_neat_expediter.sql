ALTER TABLE `scheduledMessages` ADD `phoneNumber` varchar(20) NOT NULL;--> statement-breakpoint
CREATE INDEX `idx_scheduledMessages_phoneNumber` ON `scheduledMessages` (`phoneNumber`);