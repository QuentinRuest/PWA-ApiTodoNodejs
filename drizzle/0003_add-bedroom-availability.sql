ALTER TABLE `bedrooms` ADD `is_available` boolean DEFAULT true NOT NULL;--> statement-breakpoint
ALTER TABLE `bedrooms` ADD `date_available_start` timestamp NOT NULL;--> statement-breakpoint
ALTER TABLE `bedrooms` ADD `date_available_end` timestamp NOT NULL;