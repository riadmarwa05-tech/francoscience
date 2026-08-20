-- FrancoScience V1 — MySQL 8.0+ Enterprise Database Schema
-- Generated from: FrancoScience Enterprise PRD V2
-- Architecture: Laravel API-compatible relational schema
-- Charset: utf8mb4; Collation: utf8mb4_unicode_ci

SET NAMES utf8mb4;
SET time_zone = '+00:00';

-- ================================================================
-- 1. Identity, access control, and profile ownership
-- ================================================================

CREATE TABLE `users` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `public_id` CHAR(36) NOT NULL,
  `first_name` VARCHAR(100) NOT NULL,
  `last_name` VARCHAR(100) NULL,
  `email` VARCHAR(191) NULL,
  `phone` VARCHAR(32) NULL,
  `password` VARCHAR(255) NOT NULL,
  `status` ENUM('invited','pending_activation','active','suspended','archived') NOT NULL DEFAULT 'invited',
  `email_verified_at` TIMESTAMP NULL,
  `phone_verified_at` TIMESTAMP NULL,
  `last_login_at` TIMESTAMP NULL,
  `password_changed_at` TIMESTAMP NULL,
  `remember_token` VARCHAR(100) NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted_at` TIMESTAMP NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_users_public_id` (`public_id`),
  UNIQUE KEY `uq_users_email` (`email`),
  UNIQUE KEY `uq_users_phone` (`phone`),
  KEY `idx_users_status` (`status`),
  CONSTRAINT `chk_users_login_identifier` CHECK (`email` IS NOT NULL OR `phone` IS NOT NULL)
) ENGINE=InnoDB;

CREATE TABLE `roles` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `code` VARCHAR(50) NOT NULL,
  `name` VARCHAR(100) NOT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_roles_code` (`code`)
) ENGINE=InnoDB;

CREATE TABLE `user_roles` (
  `user_id` BIGINT UNSIGNED NOT NULL,
  `role_id` BIGINT UNSIGNED NOT NULL,
  `assigned_by_user_id` BIGINT UNSIGNED NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`user_id`, `role_id`),
  KEY `idx_user_roles_role` (`role_id`),
  CONSTRAINT `fk_user_roles_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`),
  CONSTRAINT `fk_user_roles_role` FOREIGN KEY (`role_id`) REFERENCES `roles` (`id`),
  CONSTRAINT `fk_user_roles_assigned_by` FOREIGN KEY (`assigned_by_user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE TABLE `parent_profiles` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id` BIGINT UNSIGNED NOT NULL,
  `preferred_contact_channel` ENUM('email','phone','whatsapp') NOT NULL DEFAULT 'phone',
  `consent_at` TIMESTAMP NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_parent_profiles_user` (`user_id`),
  CONSTRAINT `fk_parent_profiles_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`)
) ENGINE=InnoDB;

CREATE TABLE `student_profiles` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `public_id` CHAR(36) NOT NULL,
  `parent_profile_id` BIGINT UNSIGNED NULL,
  `user_id` BIGINT UNSIGNED NULL,
  `first_name` VARCHAR(100) NOT NULL,
  `last_name` VARCHAR(100) NULL,
  `date_of_birth` DATE NULL,
  `status` ENUM('active','inactive','archived') NOT NULL DEFAULT 'active',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted_at` TIMESTAMP NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_students_public_id` (`public_id`),
  UNIQUE KEY `uq_students_user` (`user_id`),
  KEY `idx_students_parent` (`parent_profile_id`),
  KEY `idx_students_status` (`status`),
  CONSTRAINT `fk_students_parent` FOREIGN KEY (`parent_profile_id`) REFERENCES `parent_profiles` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_students_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE TABLE `account_invitations` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id` BIGINT UNSIGNED NOT NULL,
  `created_by_user_id` BIGINT UNSIGNED NULL,
  `delivery_channel` ENUM('email','phone','whatsapp') NOT NULL,
  `destination` VARCHAR(191) NOT NULL,
  `token_hash` CHAR(64) NOT NULL,
  `status` ENUM('pending','sent','accepted','expired','revoked','failed') NOT NULL DEFAULT 'pending',
  `sent_at` TIMESTAMP NULL,
  `accepted_at` TIMESTAMP NULL,
  `expires_at` TIMESTAMP NOT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_account_invitations_token` (`token_hash`),
  KEY `idx_account_invitations_user_status` (`user_id`, `status`),
  CONSTRAINT `fk_account_invitations_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`),
  CONSTRAINT `fk_account_invitations_created_by` FOREIGN KEY (`created_by_user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB;

-- ================================================================
-- 2. Academic catalog and configurable program structure
-- ================================================================

CREATE TABLE `grade_levels` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `code` VARCHAR(50) NOT NULL,
  `name_ar` VARCHAR(150) NOT NULL,
  `name_fr` VARCHAR(150) NOT NULL,
  `sort_order` SMALLINT UNSIGNED NOT NULL,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_grade_levels_code` (`code`),
  UNIQUE KEY `uq_grade_levels_sort_order` (`sort_order`)
) ENGINE=InnoDB;

CREATE TABLE `subjects` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `code` VARCHAR(50) NOT NULL,
  `name_ar` VARCHAR(150) NOT NULL,
  `name_fr` VARCHAR(150) NOT NULL,
  `sort_order` SMALLINT UNSIGNED NOT NULL,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_subjects_code` (`code`),
  UNIQUE KEY `uq_subjects_sort_order` (`sort_order`)
) ENGINE=InnoDB;

CREATE TABLE `programs` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `public_id` CHAR(36) NOT NULL,
  `grade_level_id` BIGINT UNSIGNED NOT NULL,
  `subject_id` BIGINT UNSIGNED NOT NULL,
  `code` VARCHAR(100) NOT NULL,
  `name_ar` VARCHAR(191) NOT NULL,
  `name_fr` VARCHAR(191) NOT NULL,
  `description_ar` TEXT NULL,
  `description_fr` TEXT NULL,
  `duration_weeks` SMALLINT UNSIGNED NOT NULL,
  `status` ENUM('draft','published','archived') NOT NULL DEFAULT 'draft',
  `published_at` TIMESTAMP NULL,
  `created_by_user_id` BIGINT UNSIGNED NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_programs_public_id` (`public_id`),
  UNIQUE KEY `uq_programs_code` (`code`),
  KEY `idx_programs_catalog_status` (`grade_level_id`, `subject_id`, `status`),
  CONSTRAINT `fk_programs_grade_level` FOREIGN KEY (`grade_level_id`) REFERENCES `grade_levels` (`id`),
  CONSTRAINT `fk_programs_subject` FOREIGN KEY (`subject_id`) REFERENCES `subjects` (`id`),
  CONSTRAINT `fk_programs_created_by` FOREIGN KEY (`created_by_user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  CONSTRAINT `chk_programs_duration_weeks` CHECK (`duration_weeks` > 0)
) ENGINE=InnoDB;

CREATE TABLE `program_weeks` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `program_id` BIGINT UNSIGNED NOT NULL,
  `week_number` SMALLINT UNSIGNED NOT NULL,
  `title_ar` VARCHAR(191) NOT NULL,
  `title_fr` VARCHAR(191) NOT NULL,
  `learning_objectives_ar` TEXT NULL,
  `learning_objectives_fr` TEXT NULL,
  `status` ENUM('draft','published','archived') NOT NULL DEFAULT 'draft',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_program_weeks_program_week` (`program_id`, `week_number`),
  CONSTRAINT `fk_program_weeks_program` FOREIGN KEY (`program_id`) REFERENCES `programs` (`id`) ON DELETE CASCADE,
  CONSTRAINT `chk_program_weeks_number` CHECK (`week_number` > 0)
) ENGINE=InnoDB;

CREATE TABLE `lessons` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `program_week_id` BIGINT UNSIGNED NOT NULL,
  `lesson_number` SMALLINT UNSIGNED NOT NULL,
  `title_ar` VARCHAR(191) NOT NULL,
  `title_fr` VARCHAR(191) NOT NULL,
  `estimated_minutes` SMALLINT UNSIGNED NULL,
  `status` ENUM('draft','published','archived') NOT NULL DEFAULT 'draft',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_lessons_week_lesson` (`program_week_id`, `lesson_number`),
  CONSTRAINT `fk_lessons_week` FOREIGN KEY (`program_week_id`) REFERENCES `program_weeks` (`id`) ON DELETE CASCADE,
  CONSTRAINT `chk_lessons_number` CHECK (`lesson_number` > 0)
) ENGINE=InnoDB;

CREATE TABLE `audio_assets` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `storage_disk` VARCHAR(50) NOT NULL,
  `storage_path` VARCHAR(500) NOT NULL,
  `mime_type` VARCHAR(100) NOT NULL,
  `duration_ms` INT UNSIGNED NULL,
  `file_size_bytes` BIGINT UNSIGNED NULL,
  `checksum_sha256` CHAR(64) NULL,
  `status` ENUM('draft','active','archived') NOT NULL DEFAULT 'draft',
  `created_by_user_id` BIGINT UNSIGNED NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_audio_assets_storage_path` (`storage_path`),
  KEY `idx_audio_assets_status` (`status`),
  CONSTRAINT `fk_audio_assets_created_by` FOREIGN KEY (`created_by_user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE TABLE `learning_items` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `public_id` CHAR(36) NOT NULL,
  `item_type` ENUM('word','sentence') NOT NULL,
  `french_text` TEXT NOT NULL,
  `arabic_translation` TEXT NOT NULL,
  `arabic_explanation` TEXT NULL,
  `example_sentence_fr` TEXT NULL,
  `example_sentence_ar` TEXT NULL,
  `exercise_context_fr` TEXT NULL,
  `exercise_context_ar` TEXT NULL,
  `audio_asset_id` BIGINT UNSIGNED NULL,
  `status` ENUM('draft','published','archived') NOT NULL DEFAULT 'draft',
  `created_by_user_id` BIGINT UNSIGNED NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_learning_items_public_id` (`public_id`),
  KEY `idx_learning_items_type_status` (`item_type`, `status`),
  KEY `idx_learning_items_audio` (`audio_asset_id`),
  CONSTRAINT `fk_learning_items_audio` FOREIGN KEY (`audio_asset_id`) REFERENCES `audio_assets` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_learning_items_created_by` FOREIGN KEY (`created_by_user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE TABLE `lesson_learning_items` (
  `lesson_id` BIGINT UNSIGNED NOT NULL,
  `learning_item_id` BIGINT UNSIGNED NOT NULL,
  `display_order` SMALLINT UNSIGNED NOT NULL,
  `is_required` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`lesson_id`, `learning_item_id`),
  UNIQUE KEY `uq_lesson_items_order` (`lesson_id`, `display_order`),
  CONSTRAINT `fk_lesson_items_lesson` FOREIGN KEY (`lesson_id`) REFERENCES `lessons` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_lesson_items_item` FOREIGN KEY (`learning_item_id`) REFERENCES `learning_items` (`id`)
) ENGINE=InnoDB;

-- ================================================================
-- 3. Assessments and learning activity
-- ================================================================

CREATE TABLE `assessments` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `program_id` BIGINT UNSIGNED NOT NULL,
  `lesson_id` BIGINT UNSIGNED NULL,
  `assessment_type` ENUM('placement','lesson_quiz','final') NOT NULL,
  `title_ar` VARCHAR(191) NOT NULL,
  `title_fr` VARCHAR(191) NOT NULL,
  `is_published` TINYINT(1) NOT NULL DEFAULT 0,
  `pass_score_percent` DECIMAL(5,2) NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_assessments_program_type` (`program_id`, `assessment_type`, `is_published`),
  KEY `idx_assessments_lesson` (`lesson_id`),
  CONSTRAINT `fk_assessments_program` FOREIGN KEY (`program_id`) REFERENCES `programs` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_assessments_lesson` FOREIGN KEY (`lesson_id`) REFERENCES `lessons` (`id`) ON DELETE CASCADE,
  CONSTRAINT `chk_assessments_score` CHECK (`pass_score_percent` IS NULL OR (`pass_score_percent` >= 0 AND `pass_score_percent` <= 100))
) ENGINE=InnoDB;

CREATE TABLE `assessment_questions` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `assessment_id` BIGINT UNSIGNED NOT NULL,
  `question_type` ENUM('multiple_choice','single_choice','matching','sentence_completion','translation','comprehension') NOT NULL,
  `prompt_fr` TEXT NOT NULL,
  `prompt_ar` TEXT NULL,
  `explanation_ar` TEXT NULL,
  `explanation_fr` TEXT NULL,
  `points` DECIMAL(8,2) NOT NULL DEFAULT 1.00,
  `display_order` SMALLINT UNSIGNED NOT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_assessment_questions_order` (`assessment_id`, `display_order`),
  CONSTRAINT `fk_assessment_questions_assessment` FOREIGN KEY (`assessment_id`) REFERENCES `assessments` (`id`) ON DELETE CASCADE,
  CONSTRAINT `chk_assessment_questions_points` CHECK (`points` > 0)
) ENGINE=InnoDB;

CREATE TABLE `assessment_options` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `question_id` BIGINT UNSIGNED NOT NULL,
  `option_text_fr` TEXT NOT NULL,
  `option_text_ar` TEXT NULL,
  `is_correct` TINYINT(1) NOT NULL DEFAULT 0,
  `display_order` SMALLINT UNSIGNED NOT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_assessment_options_order` (`question_id`, `display_order`),
  CONSTRAINT `fk_assessment_options_question` FOREIGN KEY (`question_id`) REFERENCES `assessment_questions` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE `student_program_enrollments` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `student_profile_id` BIGINT UNSIGNED NOT NULL,
  `program_id` BIGINT UNSIGNED NOT NULL,
  `subscription_id` BIGINT UNSIGNED NULL,
  `status` ENUM('pending','active','completed','paused','expired','cancelled') NOT NULL DEFAULT 'pending',
  `started_at` TIMESTAMP NULL,
  `completed_at` TIMESTAMP NULL,
  `last_activity_at` TIMESTAMP NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_enrollments_student_status` (`student_profile_id`, `status`),
  KEY `idx_enrollments_program_status` (`program_id`, `status`),
  CONSTRAINT `fk_enrollments_student` FOREIGN KEY (`student_profile_id`) REFERENCES `student_profiles` (`id`),
  CONSTRAINT `fk_enrollments_program` FOREIGN KEY (`program_id`) REFERENCES `programs` (`id`)
) ENGINE=InnoDB;

CREATE TABLE `assessment_attempts` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `assessment_id` BIGINT UNSIGNED NOT NULL,
  `student_profile_id` BIGINT UNSIGNED NOT NULL,
  `enrollment_id` BIGINT UNSIGNED NULL,
  `status` ENUM('in_progress','submitted','graded','abandoned') NOT NULL DEFAULT 'in_progress',
  `started_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `submitted_at` TIMESTAMP NULL,
  `graded_at` TIMESTAMP NULL,
  `score_points` DECIMAL(10,2) NULL,
  `max_points` DECIMAL(10,2) NULL,
  `score_percent` DECIMAL(5,2) NULL,
  `result_level` ENUM('level_1','level_2','level_3') NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_attempts_student_assessment` (`student_profile_id`, `assessment_id`, `status`),
  KEY `idx_attempts_enrollment` (`enrollment_id`),
  CONSTRAINT `fk_attempts_assessment` FOREIGN KEY (`assessment_id`) REFERENCES `assessments` (`id`),
  CONSTRAINT `fk_attempts_student` FOREIGN KEY (`student_profile_id`) REFERENCES `student_profiles` (`id`),
  CONSTRAINT `fk_attempts_enrollment` FOREIGN KEY (`enrollment_id`) REFERENCES `student_program_enrollments` (`id`) ON DELETE SET NULL,
  CONSTRAINT `chk_attempts_percent` CHECK (`score_percent` IS NULL OR (`score_percent` >= 0 AND `score_percent` <= 100))
) ENGINE=InnoDB;

CREATE TABLE `assessment_attempt_answers` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `attempt_id` BIGINT UNSIGNED NOT NULL,
  `question_id` BIGINT UNSIGNED NOT NULL,
  `selected_option_id` BIGINT UNSIGNED NULL,
  `answer_text` TEXT NULL,
  `is_correct` TINYINT(1) NULL,
  `points_awarded` DECIMAL(8,2) NULL,
  `answered_at` TIMESTAMP NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_attempt_answers_question` (`attempt_id`, `question_id`),
  CONSTRAINT `fk_attempt_answers_attempt` FOREIGN KEY (`attempt_id`) REFERENCES `assessment_attempts` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_attempt_answers_question` FOREIGN KEY (`question_id`) REFERENCES `assessment_questions` (`id`),
  CONSTRAINT `fk_attempt_answers_option` FOREIGN KEY (`selected_option_id`) REFERENCES `assessment_options` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE TABLE `student_lesson_progress` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `enrollment_id` BIGINT UNSIGNED NOT NULL,
  `lesson_id` BIGINT UNSIGNED NOT NULL,
  `status` ENUM('not_started','in_progress','completed') NOT NULL DEFAULT 'not_started',
  `started_at` TIMESTAMP NULL,
  `completed_at` TIMESTAMP NULL,
  `last_position` SMALLINT UNSIGNED NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_student_lesson_progress` (`enrollment_id`, `lesson_id`),
  KEY `idx_lesson_progress_status` (`enrollment_id`, `status`),
  CONSTRAINT `fk_lesson_progress_enrollment` FOREIGN KEY (`enrollment_id`) REFERENCES `student_program_enrollments` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_lesson_progress_lesson` FOREIGN KEY (`lesson_id`) REFERENCES `lessons` (`id`)
) ENGINE=InnoDB;

CREATE TABLE `student_learning_item_progress` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `student_profile_id` BIGINT UNSIGNED NOT NULL,
  `learning_item_id` BIGINT UNSIGNED NOT NULL,
  `times_viewed` INT UNSIGNED NOT NULL DEFAULT 0,
  `times_audio_played` INT UNSIGNED NOT NULL DEFAULT 0,
  `correct_attempts` INT UNSIGNED NOT NULL DEFAULT 0,
  `incorrect_attempts` INT UNSIGNED NOT NULL DEFAULT 0,
  `mastery_status` ENUM('new','learning','mastered','needs_review') NOT NULL DEFAULT 'new',
  `last_interacted_at` TIMESTAMP NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_student_learning_item` (`student_profile_id`, `learning_item_id`),
  KEY `idx_item_progress_mastery` (`student_profile_id`, `mastery_status`),
  CONSTRAINT `fk_item_progress_student` FOREIGN KEY (`student_profile_id`) REFERENCES `student_profiles` (`id`),
  CONSTRAINT `fk_item_progress_item` FOREIGN KEY (`learning_item_id`) REFERENCES `learning_items` (`id`)
) ENGINE=InnoDB;

-- ================================================================
-- 4. Subscription, manual proof-of-payment, and activation workflow
-- ================================================================

CREATE TABLE `subscription_plans` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `code` VARCHAR(100) NOT NULL,
  `name_ar` VARCHAR(191) NOT NULL,
  `name_fr` VARCHAR(191) NOT NULL,
  `max_students` SMALLINT UNSIGNED NOT NULL DEFAULT 1,
  `duration_days` SMALLINT UNSIGNED NOT NULL,
  `price_amount` DECIMAL(12,2) NOT NULL,
  `currency_code` CHAR(3) NOT NULL DEFAULT 'MAD',
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_subscription_plans_code` (`code`),
  CONSTRAINT `chk_subscription_plans_max_students` CHECK (`max_students` > 0),
  CONSTRAINT `chk_subscription_plans_duration` CHECK (`duration_days` > 0),
  CONSTRAINT `chk_subscription_plans_price` CHECK (`price_amount` >= 0)
) ENGINE=InnoDB;

CREATE TABLE `subscriptions` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `public_id` CHAR(36) NOT NULL,
  `parent_profile_id` BIGINT UNSIGNED NOT NULL,
  `subscription_plan_id` BIGINT UNSIGNED NOT NULL,
  `status` ENUM('pending','under_review','active','suspended','expired','rejected','cancelled') NOT NULL DEFAULT 'pending',
  `starts_at` TIMESTAMP NULL,
  `ends_at` TIMESTAMP NULL,
  `activated_at` TIMESTAMP NULL,
  `activated_by_user_id` BIGINT UNSIGNED NULL,
  `rejection_reason` VARCHAR(1000) NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_subscriptions_public_id` (`public_id`),
  KEY `idx_subscriptions_parent_status` (`parent_profile_id`, `status`),
  KEY `idx_subscriptions_expiry` (`status`, `ends_at`),
  CONSTRAINT `fk_subscriptions_parent` FOREIGN KEY (`parent_profile_id`) REFERENCES `parent_profiles` (`id`),
  CONSTRAINT `fk_subscriptions_plan` FOREIGN KEY (`subscription_plan_id`) REFERENCES `subscription_plans` (`id`),
  CONSTRAINT `fk_subscriptions_activated_by` FOREIGN KEY (`activated_by_user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB;

ALTER TABLE `student_program_enrollments`
  ADD CONSTRAINT `fk_enrollments_subscription` FOREIGN KEY (`subscription_id`) REFERENCES `subscriptions` (`id`) ON DELETE SET NULL;

CREATE TABLE `subscription_students` (
  `subscription_id` BIGINT UNSIGNED NOT NULL,
  `student_profile_id` BIGINT UNSIGNED NOT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`subscription_id`, `student_profile_id`),
  KEY `idx_subscription_students_student` (`student_profile_id`),
  CONSTRAINT `fk_subscription_students_subscription` FOREIGN KEY (`subscription_id`) REFERENCES `subscriptions` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_subscription_students_student` FOREIGN KEY (`student_profile_id`) REFERENCES `student_profiles` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE `payment_proofs` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `public_id` CHAR(36) NOT NULL,
  `subscription_id` BIGINT UNSIGNED NOT NULL,
  `submitted_by_user_id` BIGINT UNSIGNED NOT NULL,
  `payment_method` VARCHAR(100) NULL,
  `claimed_amount` DECIMAL(12,2) NULL,
  `currency_code` CHAR(3) NOT NULL DEFAULT 'MAD',
  `payment_reference` VARCHAR(191) NULL,
  `storage_disk` VARCHAR(50) NOT NULL,
  `storage_path` VARCHAR(500) NOT NULL,
  `mime_type` VARCHAR(100) NOT NULL,
  `status` ENUM('submitted','under_review','approved','rejected') NOT NULL DEFAULT 'submitted',
  `reviewed_by_user_id` BIGINT UNSIGNED NULL,
  `review_notes` VARCHAR(2000) NULL,
  `submitted_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `reviewed_at` TIMESTAMP NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_payment_proofs_public_id` (`public_id`),
  UNIQUE KEY `uq_payment_proofs_storage_path` (`storage_path`),
  KEY `idx_payment_proofs_subscription_status` (`subscription_id`, `status`),
  KEY `idx_payment_proofs_review_queue` (`status`, `submitted_at`),
  CONSTRAINT `fk_payment_proofs_subscription` FOREIGN KEY (`subscription_id`) REFERENCES `subscriptions` (`id`),
  CONSTRAINT `fk_payment_proofs_submitted_by` FOREIGN KEY (`submitted_by_user_id`) REFERENCES `users` (`id`),
  CONSTRAINT `fk_payment_proofs_reviewed_by` FOREIGN KEY (`reviewed_by_user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  CONSTRAINT `chk_payment_proofs_amount` CHECK (`claimed_amount` IS NULL OR `claimed_amount` >= 0)
) ENGINE=InnoDB;

CREATE TABLE `subscription_status_history` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `subscription_id` BIGINT UNSIGNED NOT NULL,
  `previous_status` ENUM('pending','under_review','active','suspended','expired','rejected','cancelled') NULL,
  `new_status` ENUM('pending','under_review','active','suspended','expired','rejected','cancelled') NOT NULL,
  `changed_by_user_id` BIGINT UNSIGNED NULL,
  `reason` VARCHAR(1000) NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_subscription_history_subscription_created` (`subscription_id`, `created_at`),
  CONSTRAINT `fk_subscription_history_subscription` FOREIGN KEY (`subscription_id`) REFERENCES `subscriptions` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_subscription_history_changed_by` FOREIGN KEY (`changed_by_user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB;

-- ================================================================
-- 5. Operations, notifications, and auditability
-- ================================================================

CREATE TABLE `notifications` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id` BIGINT UNSIGNED NOT NULL,
  `channel` ENUM('email','sms','whatsapp','in_app') NOT NULL,
  `notification_type` VARCHAR(100) NOT NULL,
  `subject` VARCHAR(191) NULL,
  `body` TEXT NOT NULL,
  `status` ENUM('queued','sent','delivered','failed','read') NOT NULL DEFAULT 'queued',
  `provider_reference` VARCHAR(191) NULL,
  `scheduled_at` TIMESTAMP NULL,
  `sent_at` TIMESTAMP NULL,
  `read_at` TIMESTAMP NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_notifications_delivery` (`user_id`, `status`, `created_at`),
  CONSTRAINT `fk_notifications_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE `audit_logs` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `actor_user_id` BIGINT UNSIGNED NULL,
  `event_type` VARCHAR(100) NOT NULL,
  `auditable_type` VARCHAR(100) NOT NULL,
  `auditable_id` BIGINT UNSIGNED NOT NULL,
  `old_values` JSON NULL,
  `new_values` JSON NULL,
  `ip_address` VARCHAR(45) NULL,
  `user_agent` VARCHAR(1000) NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_audit_logs_target` (`auditable_type`, `auditable_id`, `created_at`),
  KEY `idx_audit_logs_actor_created` (`actor_user_id`, `created_at`),
  CONSTRAINT `fk_audit_logs_actor` FOREIGN KEY (`actor_user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB;

-- ================================================================
-- 6. Required baseline roles and academic catalog seed data
-- ================================================================

INSERT INTO `roles` (`code`, `name`) VALUES
  ('super_admin', 'Super Administrator'),
  ('admin', 'Administrator'),
  ('content_editor', 'Content Editor'),
  ('parent', 'Parent'),
  ('student', 'Student');

INSERT INTO `grade_levels` (`code`, `name_ar`, `name_fr`, `sort_order`) VALUES
  ('1AC', 'الأولى إعدادي', '1ère année collège', 10),
  ('3AC', 'الثالثة إعدادي', '3ème année collège', 20),
  ('TCS', 'الجذع المشترك العلمي', 'Tronc Commun Sciences', 30);

INSERT INTO `subjects` (`code`, `name_ar`, `name_fr`, `sort_order`) VALUES
  ('MATH', 'الرياضيات', 'Mathématiques', 10),
  ('PC', 'الفيزياء والكيمياء', 'Physique-Chimie', 20),
  ('SVT', 'علوم الحياة والأرض', 'Sciences de la Vie et de la Terre', 30);

-- Recommended Laravel operational tables. These support queues, caching, and password reset flows.
CREATE TABLE `password_reset_tokens` (
  `email` VARCHAR(191) NOT NULL,
  `token` VARCHAR(255) NOT NULL,
  `created_at` TIMESTAMP NULL,
  PRIMARY KEY (`email`)
) ENGINE=InnoDB;

CREATE TABLE `jobs` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `queue` VARCHAR(255) NOT NULL,
  `payload` LONGTEXT NOT NULL,
  `attempts` TINYINT UNSIGNED NOT NULL,
  `reserved_at` INT UNSIGNED NULL,
  `available_at` INT UNSIGNED NOT NULL,
  `created_at` INT UNSIGNED NOT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_jobs_queue` (`queue`)
) ENGINE=InnoDB;

CREATE TABLE `failed_jobs` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `uuid` VARCHAR(255) NOT NULL,
  `connection` TEXT NOT NULL,
  `queue` TEXT NOT NULL,
  `payload` LONGTEXT NOT NULL,
  `exception` LONGTEXT NOT NULL,
  `failed_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_failed_jobs_uuid` (`uuid`)
) ENGINE=InnoDB;
