ALTER TABLE `scheduledMessages` ADD `messageType` enum('whatsapp','email') DEFAULT 'whatsapp' NOT NULL;--> statement-breakpoint
ALTER TABLE `scheduledMessages` ADD `subject` varchar(255);--> statement-breakpoint
ALTER TABLE `scheduledMessages` ADD `body` text NOT NULL;