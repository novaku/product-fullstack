-- =============================================================
-- E-Commerce Database Schema: Computer Peripherals
-- =============================================================

SET NAMES utf8mb4;
SET CHARACTER SET utf8mb4;

-- -------------------------------------------
-- 1. categories
-- -------------------------------------------
CREATE TABLE IF NOT EXISTS categories (
    id          BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    name        VARCHAR(100)  NOT NULL,
    slug        VARCHAR(110)  NOT NULL UNIQUE,
    description TEXT,
    image_url   VARCHAR(500),
    created_at  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -------------------------------------------
-- 2. users
-- -------------------------------------------
CREATE TABLE IF NOT EXISTS users (
    id            BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    name          VARCHAR(150) NOT NULL,
    email         VARCHAR(191) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    phone         VARCHAR(20),
    address       TEXT,
    role          ENUM('customer','admin') NOT NULL DEFAULT 'customer',
    created_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_users_email (email),
    INDEX idx_users_role  (role)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -------------------------------------------
-- 3. products
-- -------------------------------------------
CREATE TABLE IF NOT EXISTS products (
    id          BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    category_id BIGINT UNSIGNED NOT NULL,
    name        VARCHAR(255) NOT NULL,
    slug        VARCHAR(280) NOT NULL UNIQUE,
    description TEXT,
    brand       VARCHAR(100),
    sku         VARCHAR(80)  NOT NULL UNIQUE,
    price       BIGINT       NOT NULL DEFAULT 0,   -- stored in IDR (integer, no decimals)
    stock       INT          NOT NULL DEFAULT 0,
    image_url   VARCHAR(500),
    weight      DECIMAL(8,2) DEFAULT NULL,         -- grams
    is_active   TINYINT(1)   NOT NULL DEFAULT 1,
    created_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_products_category FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE RESTRICT ON UPDATE CASCADE,
    INDEX idx_products_category  (category_id),
    INDEX idx_products_brand     (brand),
    INDEX idx_products_price     (price),
    INDEX idx_products_is_active (is_active),
    FULLTEXT INDEX ft_products_search (name, description, brand)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -------------------------------------------
-- 4. carts  (one cart per user)
-- -------------------------------------------
CREATE TABLE IF NOT EXISTS carts (
    id         BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id    BIGINT UNSIGNED NOT NULL UNIQUE,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_carts_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -------------------------------------------
-- 5. cart_items
-- -------------------------------------------
CREATE TABLE IF NOT EXISTS cart_items (
    id         BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    cart_id    BIGINT UNSIGNED NOT NULL,
    product_id BIGINT UNSIGNED NOT NULL,
    quantity   INT             NOT NULL DEFAULT 1,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uq_cart_product (cart_id, product_id),
    CONSTRAINT fk_cart_items_cart    FOREIGN KEY (cart_id)    REFERENCES carts(id)    ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT fk_cart_items_product FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -------------------------------------------
-- 6. orders
-- -------------------------------------------
CREATE TABLE IF NOT EXISTS orders (
    id               BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id          BIGINT UNSIGNED NOT NULL,
    total_amount     BIGINT          NOT NULL DEFAULT 0,  -- IDR
    status           ENUM('pending','processing','shipped','delivered','cancelled') NOT NULL DEFAULT 'pending',
    shipping_address JSON            NOT NULL,
    payment_method   VARCHAR(50)     NOT NULL DEFAULT 'bank_transfer',
    notes            TEXT,
    created_at       DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at       DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_orders_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE RESTRICT ON UPDATE CASCADE,
    INDEX idx_orders_user   (user_id),
    INDEX idx_orders_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -------------------------------------------
-- 7. order_items
-- -------------------------------------------
CREATE TABLE IF NOT EXISTS order_items (
    id                 BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    order_id           BIGINT UNSIGNED NOT NULL,
    product_id         BIGINT UNSIGNED NOT NULL,
    quantity           INT             NOT NULL DEFAULT 1,
    price_at_purchase  BIGINT          NOT NULL DEFAULT 0,  -- IDR snapshot
    created_at         DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_order_items_order   FOREIGN KEY (order_id)   REFERENCES orders(id)   ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT fk_order_items_product FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE RESTRICT ON UPDATE CASCADE,
    INDEX idx_order_items_order   (order_id),
    INDEX idx_order_items_product (product_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -------------------------------------------
-- Seed: categories
-- -------------------------------------------
INSERT INTO categories (name, slug, description, image_url) VALUES
('Keyboard',     'keyboard',      'Mechanical and membrane keyboards for gaming and productivity',    'https://images.unsplash.com/photo-1541140532154-b024d705b90a?w=400'),
('Mouse',        'mouse',         'Gaming mice, office mice and wireless mice',                       'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=400'),
('Headset',      'headset',       'Gaming and professional headsets with surround sound',             'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400'),
('Monitor',      'monitor',       'Gaming monitors, 4K displays and ultrawide screens',              'https://images.unsplash.com/photo-1527443224154-c4a573d5d8fa?w=400'),
('Webcam',       'webcam',        'HD and 4K webcams for streaming and video conferencing',           'https://images.unsplash.com/photo-1587826080692-f439cd0b70da?w=400'),
('Speaker',      'speaker',       'Desktop speakers, soundbars and Bluetooth speakers',              'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=400'),
('Microphone',   'microphone',    'USB and XLR microphones for streaming and recording',             'https://images.unsplash.com/photo-1590602847861-f357a9332bbc?w=400'),
('Mouse Pad',    'mouse-pad',     'Gaming mouse pads, large desk mats and RGB mouse pads',           'https://images.unsplash.com/photo-1585771724684-38269d6639fd?w=400'),
('USB Hub',      'usb-hub',       'USB hubs, docking stations and port expanders',                   'https://images.unsplash.com/photo-1601784551446-20c9e07cdbdb?w=400'),
('Controller',   'controller',    'Game controllers for PC and console gaming',                      'https://images.unsplash.com/photo-1593118247619-e2d6f056869e?w=400');
