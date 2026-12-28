ALTER TABLE `sets` ADD `parent_set_id` text REFERENCES sets(id) ON DELETE CASCADE;
