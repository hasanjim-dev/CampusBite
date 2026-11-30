-- ============================================================
-- 010: EVENT PARTICIPANTS, EVENT SHOPS AND EVENT MENU
-- Existing regular shops and food_items remain untouched.
-- ============================================================

-- 1. Users participating in events
CREATE TABLE event_participants (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    event_id INT UNSIGNED NOT NULL,
    user_id INT UNSIGNED NOT NULL,
    status ENUM('active', 'removed') NOT NULL DEFAULT 'active',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    CONSTRAINT uq_event_participant UNIQUE (event_id, user_id),

    CONSTRAINT fk_ep_event
        FOREIGN KEY (event_id)
        REFERENCES events(id)
        ON DELETE CASCADE,

    CONSTRAINT fk_ep_user
        FOREIGN KEY (user_id)
        REFERENCES users(id)
        ON DELETE RESTRICT,

    INDEX idx_ep_user_status (user_id, status),
    INDEX idx_ep_event_status (event_id, status)
) ENGINE=InnoDB;


-- 2. One separate shop for each event participant
CREATE TABLE event_participant_shops (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    participant_id INT UNSIGNED NOT NULL,
    name VARCHAR(150) NOT NULL,
    description TEXT NULL,
    logo_url VARCHAR(500) NULL,
    location VARCHAR(255) NULL,
    contact_phone VARCHAR(30) NULL,
    contact_email VARCHAR(150) NULL,
    opening_hours VARCHAR(255) NULL,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    CONSTRAINT uq_event_participant_shop UNIQUE (participant_id),

    CONSTRAINT fk_eps_participant
        FOREIGN KEY (participant_id)
        REFERENCES event_participants(id)
        ON DELETE CASCADE,

    INDEX idx_eps_active (is_active)
) ENGINE=InnoDB;


-- 3. Separate menu items for event shops
CREATE TABLE event_participant_food_items (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    event_shop_id INT UNSIGNED NOT NULL,
    name VARCHAR(150) NOT NULL,
    description TEXT NULL,
    image_url VARCHAR(500) NULL,
    price DECIMAL(10,2) NOT NULL,
    discount_percent DECIMAL(5,2) NOT NULL DEFAULT 0.00,
    final_price DECIMAL(10,2)
        GENERATED ALWAYS AS (
            ROUND(price * (1 - discount_percent / 100), 2)
        ) STORED,
    is_available BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    CONSTRAINT chk_event_food_price CHECK (price >= 0),
    CONSTRAINT chk_event_food_discount
        CHECK (discount_percent >= 0 AND discount_percent <= 100),

    CONSTRAINT fk_epfi_shop
        FOREIGN KEY (event_shop_id)
        REFERENCES event_participant_shops(id)
        ON DELETE CASCADE,

    INDEX idx_epfi_shop (event_shop_id),
    INDEX idx_epfi_available (event_shop_id, is_available)
) ENGINE=InnoDB;
