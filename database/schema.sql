-- ============================================================================
-- ONLINE THEATRE TICKET BOOKING AND MANAGEMENT SYSTEM
-- MySQL Database Schema Definition (DDL) & Initial Seed Data
-- ============================================================================

CREATE DATABASE IF NOT EXISTS `theatre_booking_db` 
CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE `theatre_booking_db`;

SET FOREIGN_KEY_CHECKS = 0;
DROP TABLE IF EXISTS `notifications`;
DROP TABLE IF EXISTS `reviews`;
DROP TABLE IF EXISTS `tickets`;
DROP TABLE IF EXISTS `payments`;
DROP TABLE IF EXISTS `booking_seats`;
DROP TABLE IF EXISTS `bookings`;
DROP TABLE IF EXISTS `shows`;
DROP TABLE IF EXISTS `seats`;
DROP TABLE IF EXISTS `screens`;
DROP TABLE IF EXISTS `theatres`;
DROP TABLE IF EXISTS `movies`;
DROP TABLE IF EXISTS `users`;
SET FOREIGN_KEY_CHECKS = 1;

-- ----------------------------------------------------------------------------
-- 1. USERS TABLE
-- ----------------------------------------------------------------------------
CREATE TABLE `users` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `username` VARCHAR(150) NOT NULL UNIQUE,
    `email` VARCHAR(255) NOT NULL UNIQUE,
    `password` VARCHAR(255) NOT NULL,
    `first_name` VARCHAR(100) NOT NULL DEFAULT '',
    `last_name` VARCHAR(100) NOT NULL DEFAULT '',
    `phone` VARCHAR(20) DEFAULT NULL,
    `role` ENUM('customer', 'admin') NOT NULL DEFAULT 'customer',
    `avatar` VARCHAR(500) DEFAULT NULL,
    `is_active` BOOLEAN NOT NULL DEFAULT TRUE,
    `is_staff` BOOLEAN NOT NULL DEFAULT FALSE,
    `is_superuser` BOOLEAN NOT NULL DEFAULT FALSE,
    `date_joined` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `last_login` DATETIME DEFAULT NULL,
    INDEX `idx_users_email` (`email`),
    INDEX `idx_users_role` (`role`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 2. MOVIES TABLE
-- ----------------------------------------------------------------------------
CREATE TABLE `movies` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `title` VARCHAR(255) NOT NULL,
    `description` TEXT NOT NULL,
    `genre` VARCHAR(100) NOT NULL,
    `language` VARCHAR(50) NOT NULL,
    `duration` INT NOT NULL COMMENT 'Duration in minutes',
    `release_date` DATE NOT NULL,
    `poster_url` VARCHAR(1000) DEFAULT NULL,
    `banner_url` VARCHAR(1000) DEFAULT NULL,
    `trailer_url` VARCHAR(1000) DEFAULT NULL,
    `rating` DECIMAL(3, 1) NOT NULL DEFAULT 0.0,
    `total_votes` INT NOT NULL DEFAULT 0,
    `status` ENUM('now_showing', 'upcoming', 'archived') NOT NULL DEFAULT 'now_showing',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX `idx_movies_status` (`status`),
    INDEX `idx_movies_genre` (`genre`),
    INDEX `idx_movies_language` (`language`),
    FULLTEXT `ft_movie_search` (`title`, `description`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 3. THEATRES TABLE
-- ----------------------------------------------------------------------------
CREATE TABLE `theatres` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `name` VARCHAR(255) NOT NULL,
    `city` VARCHAR(100) NOT NULL,
    `address` VARCHAR(500) NOT NULL,
    `contact_number` VARCHAR(20) DEFAULT NULL,
    `email` VARCHAR(150) DEFAULT NULL,
    `facilities` VARCHAR(500) DEFAULT 'Dolby Atmos, 4K Projection, Recliner Seats, Cafeteria, Free Parking',
    `is_active` BOOLEAN NOT NULL DEFAULT TRUE,
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX `idx_theatres_city` (`city`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 4. SCREENS TABLE
-- ----------------------------------------------------------------------------
CREATE TABLE `screens` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `theatre_id` INT NOT NULL,
    `name` VARCHAR(100) NOT NULL,
    `screen_type` VARCHAR(50) NOT NULL DEFAULT '2D' COMMENT 'e.g., 2D, 3D, IMAX 3D, 4DX',
    `total_rows` INT NOT NULL DEFAULT 8,
    `total_columns` INT NOT NULL DEFAULT 12,
    `total_seats` INT NOT NULL DEFAULT 96,
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT `fk_screens_theatre` FOREIGN KEY (`theatre_id`) 
        REFERENCES `theatres` (`id`) ON DELETE CASCADE,
    INDEX `idx_screens_theatre` (`theatre_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 5. SEATS TABLE
-- ----------------------------------------------------------------------------
CREATE TABLE `seats` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `screen_id` INT NOT NULL,
    `seat_number` VARCHAR(10) NOT NULL,
    `row_letter` VARCHAR(5) NOT NULL,
    `col_number` INT NOT NULL,
    `tier` ENUM('silver', 'gold', 'premium') NOT NULL DEFAULT 'silver',
    `is_active` BOOLEAN NOT NULL DEFAULT TRUE,
    CONSTRAINT `fk_seats_screen` FOREIGN KEY (`screen_id`) 
        REFERENCES `screens` (`id`) ON DELETE CASCADE,
    UNIQUE KEY `uq_screen_seat` (`screen_id`, `seat_number`),
    INDEX `idx_seats_screen_tier` (`screen_id`, `tier`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 6. SHOWS TABLE
-- ----------------------------------------------------------------------------
CREATE TABLE `shows` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `movie_id` INT NOT NULL,
    `screen_id` INT NOT NULL,
    `show_date` DATE NOT NULL,
    `start_time` TIME NOT NULL,
    `end_time` TIME NOT NULL,
    `price_silver` DECIMAL(8, 2) NOT NULL DEFAULT 150.00,
    `price_gold` DECIMAL(8, 2) NOT NULL DEFAULT 250.00,
    `price_premium` DECIMAL(8, 2) NOT NULL DEFAULT 400.00,
    `status` ENUM('scheduled', 'ongoing', 'completed', 'cancelled') NOT NULL DEFAULT 'scheduled',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT `fk_shows_movie` FOREIGN KEY (`movie_id`) 
        REFERENCES `movies` (`id`) ON DELETE CASCADE,
    CONSTRAINT `fk_shows_screen` FOREIGN KEY (`screen_id`) 
        REFERENCES `screens` (`id`) ON DELETE CASCADE,
    INDEX `idx_shows_date_movie` (`show_date`, `movie_id`),
    INDEX `idx_shows_screen` (`screen_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 7. BOOKINGS TABLE
-- ----------------------------------------------------------------------------
CREATE TABLE `bookings` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `booking_reference` VARCHAR(40) NOT NULL UNIQUE,
    `user_id` INT NOT NULL,
    `show_id` INT NOT NULL,
    `total_seats` INT NOT NULL DEFAULT 1,
    `subtotal` DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    `tax_amount` DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    `convenience_fee` DECIMAL(10, 2) NOT NULL DEFAULT 30.00,
    `total_amount` DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    `status` ENUM('pending', 'confirmed', 'cancelled', 'refunded', 'expired') NOT NULL DEFAULT 'pending',
    `booking_date` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `cancellation_reason` VARCHAR(255) DEFAULT NULL,
    `cancelled_at` DATETIME DEFAULT NULL,
    `refund_amount` DECIMAL(10, 2) DEFAULT 0.00,
    CONSTRAINT `fk_bookings_user` FOREIGN KEY (`user_id`) 
        REFERENCES `users` (`id`) ON DELETE CASCADE,
    CONSTRAINT `fk_bookings_show` FOREIGN KEY (`show_id`) 
        REFERENCES `shows` (`id`) ON DELETE CASCADE,
    INDEX `idx_bookings_user` (`user_id`),
    INDEX `idx_bookings_show` (`show_id`),
    INDEX `idx_bookings_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 8. BOOKING_SEATS TABLE (With seat hold & locking support)
-- ----------------------------------------------------------------------------
CREATE TABLE `booking_seats` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `booking_id` INT NOT NULL,
    `seat_id` INT NOT NULL,
    `show_id` INT NOT NULL,
    `tier` ENUM('silver', 'gold', 'premium') NOT NULL,
    `price` DECIMAL(8, 2) NOT NULL,
    `status` ENUM('held', 'booked', 'released', 'cancelled') NOT NULL DEFAULT 'held',
    `held_until` DATETIME DEFAULT NULL,
    CONSTRAINT `fk_bseats_booking` FOREIGN KEY (`booking_id`) 
        REFERENCES `bookings` (`id`) ON DELETE CASCADE,
    CONSTRAINT `fk_bseats_seat` FOREIGN KEY (`seat_id`) 
        REFERENCES `seats` (`id`) ON DELETE CASCADE,
    CONSTRAINT `fk_bseats_show` FOREIGN KEY (`show_id`) 
        REFERENCES `shows` (`id`) ON DELETE CASCADE,
    INDEX `idx_bseats_show_seat` (`show_id`, `seat_id`, `status`),
    INDEX `idx_bseats_held_until` (`held_until`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 9. PAYMENTS TABLE
-- ----------------------------------------------------------------------------
CREATE TABLE `payments` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `booking_id` INT NOT NULL,
    `transaction_id` VARCHAR(100) NOT NULL UNIQUE,
    `payment_method` ENUM('card', 'upi', 'netbanking', 'wallet') NOT NULL DEFAULT 'card',
    `amount` DECIMAL(10, 2) NOT NULL,
    `currency` VARCHAR(10) NOT NULL DEFAULT 'INR',
    `status` ENUM('initiated', 'successful', 'failed', 'refunded') NOT NULL DEFAULT 'initiated',
    `gateway_response` JSON DEFAULT NULL,
    `paid_at` DATETIME DEFAULT NULL,
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT `fk_payments_booking` FOREIGN KEY (`booking_id`) 
        REFERENCES `bookings` (`id`) ON DELETE CASCADE,
    INDEX `idx_payments_tx` (`transaction_id`),
    INDEX `idx_payments_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 10. TICKETS TABLE (Digital tickets with QR code & verification)
-- ----------------------------------------------------------------------------
CREATE TABLE `tickets` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `booking_id` INT NOT NULL,
    `ticket_number` VARCHAR(60) NOT NULL UNIQUE,
    `qr_code_data` TEXT NOT NULL,
    `verification_hash` VARCHAR(64) NOT NULL,
    `is_verified` BOOLEAN NOT NULL DEFAULT FALSE,
    `verified_at` DATETIME DEFAULT NULL,
    `pdf_file_path` VARCHAR(500) DEFAULT NULL,
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT `fk_tickets_booking` FOREIGN KEY (`booking_id`) 
        REFERENCES `bookings` (`id`) ON DELETE CASCADE,
    INDEX `idx_tickets_number` (`ticket_number`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 11. REVIEWS TABLE
-- ----------------------------------------------------------------------------
CREATE TABLE `reviews` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `user_id` INT NOT NULL,
    `movie_id` INT NOT NULL,
    `rating` INT NOT NULL CHECK (`rating` >= 1 AND `rating` <= 5),
    `comment` TEXT DEFAULT NULL,
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT `fk_reviews_user` FOREIGN KEY (`user_id`) 
        REFERENCES `users` (`id`) ON DELETE CASCADE,
    CONSTRAINT `fk_reviews_movie` FOREIGN KEY (`movie_id`) 
        REFERENCES `movies` (`id`) ON DELETE CASCADE,
    UNIQUE KEY `uq_user_movie_review` (`user_id`, `movie_id`),
    INDEX `idx_reviews_movie` (`movie_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 12. NOTIFICATIONS TABLE
-- ----------------------------------------------------------------------------
CREATE TABLE `notifications` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `user_id` INT NOT NULL,
    `title` VARCHAR(255) NOT NULL,
    `message` TEXT NOT NULL,
    `type` ENUM('booking_confirmed', 'cancellation', 'reminder', 'refund', 'system') NOT NULL DEFAULT 'system',
    `is_read` BOOLEAN NOT NULL DEFAULT FALSE,
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT `fk_notifications_user` FOREIGN KEY (`user_id`) 
        REFERENCES `users` (`id`) ON DELETE CASCADE,
    INDEX `idx_notif_user_unread` (`user_id`, `is_read`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================================
-- SEED DATA
-- ============================================================================

-- Default Admin & Customer users (Passwords are hashed in Django, shown here as reference)
INSERT INTO `users` (`id`, `username`, `email`, `password`, `first_name`, `last_name`, `phone`, `role`, `is_staff`, `is_superuser`, `date_joined`) VALUES
(1, 'Admin', 'admin@cineverse.com', 'pbkdf2_sha256$870000$somesalt$somehash', 'System', 'Admin', '+1234567890', 'admin', TRUE, TRUE, NOW()),
(2, 'johndoe', 'john@example.com', 'pbkdf2_sha256$870000$somesalt$somehash', 'John', 'Doe', '+1987654321', 'customer', FALSE, FALSE, NOW());

-- Sample Movies
INSERT INTO `movies` (`id`, `title`, `description`, `genre`, `language`, `duration`, `release_date`, `poster_url`, `banner_url`, `trailer_url`, `rating`, `total_votes`, `status`) VALUES
(1, 'Cyberpunk: Neon Horizon', 'In a dystopian mega-city bathed in neon light, a cybernetically enhanced mercenary embarks on a rogue mission to expose a rogue AI controlling corporate syndicates.', 'Sci-Fi / Action', 'English', 148, '2026-11-15', 'https://images.unsplash.com/photo-1578632767115-351597cf2477?w=800&q=80', 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=1600&q=80', 'https://www.youtube.com/watch?v=dQw4w9WgXcQ', 4.8, 1250, 'now_showing'),
(2, 'The Shadow Realm', 'When ancient seals fracture beneath an isolated cathedral, an occult scholar and a detective must solve supernatural enigmas before dusk falls forever.', 'Thriller / Mystery', 'English', 132, '2026-11-20', 'https://images.unsplash.com/photo-1536440136628-849c177e76a1?w=800&q=80', 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=1600&q=80', 'https://www.youtube.com/watch?v=dQw4w9WgXcQ', 4.6, 940, 'now_showing'),
(3, 'Galactic Odyssey', 'Humanity makes its daring maiden voyage through a stabilized wormhole to Andromeda, facing cosmic wonders and incomprehensible celestial forces.', 'Sci-Fi / Adventure', 'English', 165, '2026-11-10', 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=800&q=80', 'https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?w=1600&q=80', 'https://www.youtube.com/watch?v=dQw4w9WgXcQ', 4.9, 2100, 'now_showing'),
(4, 'Echoes of Eternity', 'An emotional orchestral romance spanning two centuries, connected by a magical grand piano and letters hidden in a Venetian palazzo.', 'Drama / Romance', 'French', 124, '2026-11-22', 'https://images.unsplash.com/photo-1514306191717-452ec28c7814?w=800&q=80', 'https://images.unsplash.com/photo-1507676184212-d03ab07a01bf?w=1600&q=80', 'https://www.youtube.com/watch?v=dQw4w9WgXcQ', 4.4, 620, 'now_showing'),
(5, 'Apex Vanguard: Reborn', 'A legendary covert operative is reactivated when rogue aerospace hypersonic drones threaten international peace treaties.', 'Action / Spy', 'English', 138, '2026-12-05', 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?w=800&q=80', 'https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?w=1600&q=80', 'https://www.youtube.com/watch?v=dQw4w9WgXcQ', 0.0, 0, 'upcoming'),
(6, 'Mystic Forest Chronicles', 'An animated mythical journey through an enchanted biosphere where ancient elemental spirits awaken to protect the sacred tree of life.', 'Animation / Family', 'Hindi', 115, '2026-12-18', 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=800&q=80', 'https://images.unsplash.com/photo-1534447677768-be436bb09401?w=1600&q=80', 'https://www.youtube.com/watch?v=dQw4w9WgXcQ', 0.0, 0, 'upcoming');

-- Sample Theatres
INSERT INTO `theatres` (`id`, `name`, `city`, `address`, `contact_number`, `email`, `facilities`) VALUES
(1, 'CineVerse IMAX Grand Multiplex', 'Metropolis City', '452 Cinema Blvd, Downtown Mall, Level 4', '+1-800-555-0199', 'grand@cineverse.com', 'IMAX Laser 3D, Dolby Atmos 7.1, Luxe Recliners, Gourmet Bistro, Valet Parking'),
(2, 'Starlight Royal Cinemas', 'Metropolis City', '78 Boulevard of the Stars, Uptown Galleria', '+1-800-555-0188', 'royal@starlight.com', '4DX Motion, Dolby 5.1, Premium Pushback, Arcade, Snack Bar'),
(3, 'Pinnacle PVR Luxe CineDome', 'Silver Coast', '12 Oceanview Drive, Pinnacle Harbor', '+1-800-555-0177', 'pinnacle@pvrluxe.com', 'ScreenX 270°, Dolby Atmos, Private VIP Lounges, In-Seat Dining');

-- Sample Screens
INSERT INTO `screens` (`id`, `theatre_id`, `name`, `screen_type`, `total_rows`, `total_columns`, `total_seats`) VALUES
(1, 1, 'Screen 1 (IMAX Laser)', 'IMAX 3D', 8, 12, 96),
(2, 1, 'Screen 2 (Dolby Atmos Prime)', '2D', 8, 12, 96),
(3, 2, 'Audi 1 (4DX Experience)', '4DX', 6, 10, 60),
(4, 3, 'Audi Luxe VIP', 'ScreenX', 6, 10, 60);

-- Generate Seats for Screen 1 (Rows A-H, Cols 1-12)
-- A-B: Silver ($150), C-F: Gold ($250), G-H: Premium / Recliner ($400)
INSERT INTO `seats` (`screen_id`, `seat_number`, `row_letter`, `col_number`, `tier`) VALUES
-- Row A (Silver)
(1, 'A1', 'A', 1, 'silver'), (1, 'A2', 'A', 2, 'silver'), (1, 'A3', 'A', 3, 'silver'), (1, 'A4', 'A', 4, 'silver'),
(1, 'A5', 'A', 5, 'silver'), (1, 'A6', 'A', 6, 'silver'), (1, 'A7', 'A', 7, 'silver'), (1, 'A8', 'A', 8, 'silver'),
(1, 'A9', 'A', 9, 'silver'), (1, 'A10', 'A', 10, 'silver'), (1, 'A11', 'A', 11, 'silver'), (1, 'A12', 'A', 12, 'silver'),
-- Row B (Silver)
(1, 'B1', 'B', 1, 'silver'), (1, 'B2', 'B', 2, 'silver'), (1, 'B3', 'B', 3, 'silver'), (1, 'B4', 'B', 4, 'silver'),
(1, 'B5', 'B', 5, 'silver'), (1, 'B6', 'B', 6, 'silver'), (1, 'B7', 'B', 7, 'silver'), (1, 'B8', 'B', 8, 'silver'),
(1, 'B9', 'B', 9, 'silver'), (1, 'B10', 'B', 10, 'silver'), (1, 'B11', 'B', 11, 'silver'), (1, 'B12', 'B', 12, 'silver'),
-- Row C (Gold)
(1, 'C1', 'C', 1, 'gold'), (1, 'C2', 'C', 2, 'gold'), (1, 'C3', 'C', 3, 'gold'), (1, 'C4', 'C', 4, 'gold'),
(1, 'C5', 'C', 5, 'gold'), (1, 'C6', 'C', 6, 'gold'), (1, 'C7', 'C', 7, 'gold'), (1, 'C8', 'C', 8, 'gold'),
(1, 'C9', 'C', 9, 'gold'), (1, 'C10', 'C', 10, 'gold'), (1, 'C11', 'C', 11, 'gold'), (1, 'C12', 'C', 12, 'gold'),
-- Row D (Gold)
(1, 'D1', 'D', 1, 'gold'), (1, 'D2', 'D', 2, 'gold'), (1, 'D3', 'D', 3, 'gold'), (1, 'D4', 'D', 4, 'gold'),
(1, 'D5', 'D', 5, 'gold'), (1, 'D6', 'D', 6, 'gold'), (1, 'D7', 'D', 7, 'gold'), (1, 'D8', 'D', 8, 'gold'),
(1, 'D9', 'D', 9, 'gold'), (1, 'D10', 'D', 10, 'gold'), (1, 'D11', 'D', 11, 'gold'), (1, 'D12', 'D', 12, 'gold'),
-- Row E (Gold)
(1, 'E1', 'E', 1, 'gold'), (1, 'E2', 'E', 2, 'gold'), (1, 'E3', 'E', 3, 'gold'), (1, 'E4', 'E', 4, 'gold'),
(1, 'E5', 'E', 5, 'gold'), (1, 'E6', 'E', 6, 'gold'), (1, 'E7', 'E', 7, 'gold'), (1, 'E8', 'E', 8, 'gold'),
(1, 'E9', 'E', 9, 'gold'), (1, 'E10', 'E', 10, 'gold'), (1, 'E11', 'E', 11, 'gold'), (1, 'E12', 'E', 12, 'gold'),
-- Row F (Gold)
(1, 'F1', 'F', 1, 'gold'), (1, 'F2', 'F', 2, 'gold'), (1, 'F3', 'F', 3, 'gold'), (1, 'F4', 'F', 4, 'gold'),
(1, 'F5', 'F', 5, 'gold'), (1, 'F6', 'F', 6, 'gold'), (1, 'F7', 'F', 7, 'gold'), (1, 'F8', 'F', 8, 'gold'),
(1, 'F9', 'F', 9, 'gold'), (1, 'F10', 'F', 10, 'gold'), (1, 'F11', 'F', 11, 'gold'), (1, 'F12', 'F', 12, 'gold'),
-- Row G (Premium Recliner)
(1, 'G1', 'G', 1, 'premium'), (1, 'G2', 'G', 2, 'premium'), (1, 'G3', 'G', 3, 'premium'), (1, 'G4', 'G', 4, 'premium'),
(1, 'G5', 'G', 5, 'premium'), (1, 'G6', 'G', 6, 'premium'), (1, 'G7', 'G', 7, 'premium'), (1, 'G8', 'G', 8, 'premium'),
(1, 'G9', 'G', 9, 'premium'), (1, 'G10', 'G', 10, 'premium'), (1, 'G11', 'G', 11, 'premium'), (1, 'G12', 'G', 12, 'premium'),
-- Row H (Premium Recliner)
(1, 'H1', 'H', 1, 'premium'), (1, 'H2', 'H', 2, 'premium'), (1, 'H3', 'H', 3, 'premium'), (1, 'H4', 'H', 4, 'premium'),
(1, 'H5', 'H', 5, 'premium'), (1, 'H6', 'H', 6, 'premium'), (1, 'H7', 'H', 7, 'premium'), (1, 'H8', 'H', 8, 'premium'),
(1, 'H9', 'H', 9, 'premium'), (1, 'H10', 'H', 10, 'premium'), (1, 'H11', 'H', 11, 'premium'), (1, 'H12', 'H', 12, 'premium');

-- Sample Shows
INSERT INTO `shows` (`id`, `movie_id`, `screen_id`, `show_date`, `start_time`, `end_time`, `price_silver`, `price_gold`, `price_premium`, `status`) VALUES
(1, 1, 1, CURDATE(), '10:00:00', '12:35:00', 160.00, 260.00, 420.00, 'scheduled'),
(2, 1, 1, CURDATE(), '14:30:00', '17:05:00', 180.00, 280.00, 450.00, 'scheduled'),
(3, 1, 1, CURDATE(), '19:00:00', '21:35:00', 200.00, 320.00, 500.00, 'scheduled'),
(4, 2, 2, CURDATE(), '11:15:00', '13:30:00', 140.00, 230.00, 380.00, 'scheduled'),
(5, 2, 2, CURDATE(), '16:00:00', '18:15:00', 160.00, 250.00, 400.00, 'scheduled'),
(6, 3, 1, DATE_ADD(CURDATE(), INTERVAL 1 DAY), '13:00:00', '15:50:00', 180.00, 290.00, 460.00, 'scheduled'),
(7, 3, 1, DATE_ADD(CURDATE(), INTERVAL 1 DAY), '18:00:00', '20:50:00', 220.00, 350.00, 520.00, 'scheduled'),
(8, 4, 2, DATE_ADD(CURDATE(), INTERVAL 1 DAY), '15:00:00', '17:10:00', 140.00, 220.00, 360.00, 'scheduled');
