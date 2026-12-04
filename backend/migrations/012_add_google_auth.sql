-- Migration 012: Add Google Authentication Support

ALTER TABLE users
MODIFY COLUMN password_hash VARCHAR(255) NULL,
ADD COLUMN google_id VARCHAR(255) NULL,
ADD UNIQUE KEY uq_users_google_id (google_id);
