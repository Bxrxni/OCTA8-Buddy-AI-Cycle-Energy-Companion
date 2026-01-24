-- Database Schema for Women's Health App (PostgreSQL/Supabase)

CREATE TABLE IF NOT EXISTS users (
    id BIGSERIAL PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS daily_logs (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL,
    log_date DATE NOT NULL,
    mood_level INT, -- 1-5
    energy_level INT, -- 1-5
    stress_level INT, -- 1-10
    symptoms JSONB, -- Stored as JSONB array e.g. ["cramps", "headache"]
    cycle_day INT,
    phase VARCHAR(20),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT unique_user_date UNIQUE (user_id, log_date)
);

CREATE TABLE IF NOT EXISTS ai_memory (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL,
    last_message TEXT, -- The user's last input or summary
    ai_response_summary TEXT, -- Summary of what advice was given
    mood_context VARCHAR(50), -- e.g. "Anxious", "Happy"
    stress_level INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS self_care_progress (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL UNIQUE,
    completed_tasks JSONB DEFAULT '[]', -- Array of task IDs completed today
    last_completed_date DATE,
    streak_count INT DEFAULT 0,
    total_tasks INT DEFAULT 6,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS chat_messages (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL,
    sender VARCHAR(10) NOT NULL, -- 'user' or 'bot'
    message TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_chat_user_time ON chat_messages(user_id, created_at DESC);

-- ═══════════════════════════════════════════════════════════════════════════
-- BUDDY CHATS TABLE (New Isolation Logic)
-- ═══════════════════════════════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS buddy_chats (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL, -- Supports legacy int or Supabase UUID cast
    role VARCHAR(20) NOT NULL, -- 'user' or 'assistant'
    message TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_buddy_chats_user ON buddy_chats(user_id);


-- ═══════════════════════════════════════════════════════════════════════════
-- COMMUNITY WALL TABLE
-- ═══════════════════════════════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS community_posts (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL, -- For tracking, not displayed
    content TEXT NOT NULL,
    anonymous_name VARCHAR(100) DEFAULT 'Anonymous User',
    reactions JSONB DEFAULT '{"hearts": 0, "hugs": 0, "strength": 0}',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_community_posts_time ON community_posts(created_at DESC);

-- ═══════════════════════════════════════════════════════════════════════════
-- REPORTS TABLE
-- ═══════════════════════════════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS community_post_reports (
    id BIGSERIAL PRIMARY KEY,
    post_id BIGINT NOT NULL,
    user_id BIGINT NOT NULL, -- The reporter
    reason VARCHAR(50) NOT NULL, -- e.g. "spam", "harassment"
    details TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (post_id) REFERENCES community_posts(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
