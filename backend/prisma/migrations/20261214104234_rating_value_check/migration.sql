-- This is an empty migration.-- Ensure rating value is always between 1 and 5
ALTER TABLE `Rating` ADD CONSTRAINT `Rating_value_check` CHECK (`value` BETWEEN 1 AND 5);