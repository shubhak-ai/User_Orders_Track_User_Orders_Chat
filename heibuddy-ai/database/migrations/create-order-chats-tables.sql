-- ============================================================================
-- Order Chat System - Database Schema
-- ============================================================================
-- This schema supports User ↔ Delivery Partner real-time chat for orders
-- Optimized for:
-- - Fast message retrieval with cursor pagination
-- - Efficient read status tracking
-- - Real-time participant status
-- ============================================================================

-- ─── Table: order_chats ───────────────────────────────────────────────────
-- Stores chat metadata and last message info for each order
CREATE TABLE IF NOT EXISTS order_chats (
    chat_id VARCHAR(64) PRIMARY KEY,
    order_id VARCHAR(64) NOT NULL UNIQUE,
    user_id VARCHAR(64) NOT NULL,
    partner_id VARCHAR(64),

    -- Last message tracking
    last_message TEXT,
    last_message_at TIMESTAMP,

    -- Read status per participant
    user_read_at TIMESTAMP,
    partner_read_at TIMESTAMP,

    -- Audit timestamps
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    -- Indexes for fast lookups
    INDEX idx_order_id (order_id),
    INDEX idx_user_id (user_id),
    INDEX idx_partner_id (partner_id),
    INDEX idx_updated_at (updated_at DESC)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ─── Table: order_chat_messages ───────────────────────────────────────────
-- Stores all chat messages with cursor-based pagination support
CREATE TABLE IF NOT EXISTS order_chat_messages (
    message_id VARCHAR(64) PRIMARY KEY,
    chat_id VARCHAR(64) NOT NULL,
    sender_id VARCHAR(64) NOT NULL,
    sender_role ENUM('user', 'partner', 'system') NOT NULL,

    -- Message content
    message TEXT NOT NULL,
    message_type ENUM('text', 'image', 'system') NOT NULL DEFAULT 'text',
    metadata JSON, -- For image URLs, system event data, etc.

    -- Read tracking
    read_at TIMESTAMP,

    -- Audit timestamps
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    -- Foreign key
    FOREIGN KEY (chat_id) REFERENCES order_chats(chat_id) ON DELETE CASCADE,

    -- Indexes for efficient queries
    INDEX idx_chat_id_created (chat_id, created_at ASC), -- For pagination
    INDEX idx_chat_id_unread (chat_id, read_at), -- For unread count
    INDEX idx_sender (sender_id, created_at DESC), -- For sender history
    INDEX idx_created_at (created_at DESC) -- For global recent messages
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ─── Trigger: Update order_chats.updated_at ───────────────────────────────
DELIMITER $$
CREATE TRIGGER update_order_chats_timestamp
BEFORE UPDATE ON order_chats
FOR EACH ROW
BEGIN
    SET NEW.updated_at = CURRENT_TIMESTAMP;
END$$
DELIMITER ;

-- ─── Trigger: Update last_message in order_chats ──────────────────────────
DELIMITER $$
CREATE TRIGGER update_last_message_on_insert
AFTER INSERT ON order_chat_messages
FOR EACH ROW
BEGIN
    UPDATE order_chats
    SET
        last_message = NEW.message,
        last_message_at = NEW.created_at,
        updated_at = CURRENT_TIMESTAMP
    WHERE chat_id = NEW.chat_id;
END$$
DELIMITER ;

-- ============================================================================
-- Performance Notes:
-- ============================================================================
-- 1. Cursor Pagination:
--    - Use created_at + message_id for stable pagination
--    - Query: WHERE chat_id = ? AND created_at > ? ORDER BY created_at ASC LIMIT ?
--
-- 2. Unread Count:
--    - User unread: SELECT COUNT(*) WHERE chat_id = ? AND sender_role = 'partner' AND read_at IS NULL
--    - Partner unread: SELECT COUNT(*) WHERE chat_id = ? AND sender_role = 'user' AND read_at IS NULL
--
-- 3. Indexing Strategy:
--    - Composite indexes on (chat_id, created_at) for fast message retrieval
--    - Separate index on read_at for unread tracking
--
-- 4. Scaling Considerations:
--    - Archive messages older than 90 days to order_chat_messages_archive
--    - Implement read replicas for high read load
--    - Consider Redis for active chat room state (typing indicators, online status)
-- ============================================================================
