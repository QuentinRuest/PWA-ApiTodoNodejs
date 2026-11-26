CREATE TABLE `bedrooms` (
	`id` varchar(36) NOT NULL,
	`bedroom_number` int NOT NULL,
	`bedroom_type` varchar(36) NOT NULL,
	`description` varchar(500) NOT NULL,
	`nb_max_clients` int NOT NULL,
	`size_m2` double NOT NULL,
	`bed1` varchar(36) NOT NULL,
	`bed2` varchar(36),
	`price` double NOT NULL,
	`hotel_name` varchar(255) NOT NULL,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `bedrooms_id` PRIMARY KEY(`id`),
	CONSTRAINT `bedrooms_bedroom_number_unique` UNIQUE(`bedroom_number`)
);
--> statement-breakpoint
ALTER TABLE `users` ADD `first_name` varchar(100) NOT NULL;--> statement-breakpoint
ALTER TABLE `users` ADD `last_name` varchar(100) NOT NULL;--> statement-breakpoint
ALTER TABLE `users` ADD `role` varchar(20) DEFAULT 'client' NOT NULL;