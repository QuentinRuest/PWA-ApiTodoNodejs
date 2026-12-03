ALTER TABLE `bedrooms` MODIFY COLUMN `user_id` varchar(36);--> statement-breakpoint
ALTER TABLE `bedrooms` ADD `bedroom_number` int NOT NULL;