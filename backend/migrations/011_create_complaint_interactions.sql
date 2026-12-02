
-- Complaint Likes
CREATE TABLE IF NOT EXISTS complaint_reactions (
    user_id INT UNSIGNED NOT NULL,
    complaint_id INT UNSIGNED NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    PRIMARY KEY (user_id, complaint_id),

    CONSTRAINT fk_cr_user
        FOREIGN KEY (user_id)
        REFERENCES users(id)
        ON DELETE CASCADE,

    CONSTRAINT fk_cr_complaint
        FOREIGN KEY (complaint_id)
        REFERENCES complaints(id)
        ON DELETE CASCADE,

    INDEX idx_cr_complaint (complaint_id)
) ENGINE=InnoDB;


-- Complaint Comments and Replies
CREATE TABLE IF NOT EXISTS complaint_comments (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    complaint_id INT UNSIGNED NOT NULL,
    user_id INT UNSIGNED NOT NULL,
    parent_comment_id INT UNSIGNED NULL,
    body TEXT NOT NULL,
    is_edited BOOLEAN NOT NULL DEFAULT FALSE,
    status ENUM('published', 'removed') NOT NULL DEFAULT 'published',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    CONSTRAINT fk_cc_complaint
        FOREIGN KEY (complaint_id)
        REFERENCES complaints(id)
        ON DELETE CASCADE,

    CONSTRAINT fk_cc_user
        FOREIGN KEY (user_id)
        REFERENCES users(id)
        ON DELETE CASCADE,

    CONSTRAINT fk_cc_parent
        FOREIGN KEY (parent_comment_id)
        REFERENCES complaint_comments(id)
        ON DELETE CASCADE,

    INDEX idx_cc_complaint (complaint_id, created_at),
    INDEX idx_cc_parent (parent_comment_id)
) ENGINE=InnoDB;
