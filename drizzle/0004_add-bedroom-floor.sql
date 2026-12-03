ALTER TABLE `bedrooms` DROP INDEX `bedrooms_bedroom_number_unique`;--> statement-breakpoint
ALTER TABLE `bedrooms` ADD `user_id` varchar(36) NOT NULL;--> statement-breakpoint
ALTER TABLE `bedrooms` DROP COLUMN `bedroom_number`;--> statement-breakpoint
ALTER TABLE `bedrooms` DROP COLUMN `bedroom_type`;--> statement-breakpoint
ALTER TABLE `bedrooms` DROP COLUMN `description`;--> statement-breakpoint
ALTER TABLE `bedrooms` DROP COLUMN `nb_max_clients`;--> statement-breakpoint
ALTER TABLE `bedrooms` DROP COLUMN `hotel_name`;