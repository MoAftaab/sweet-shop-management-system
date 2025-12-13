-- 001_create_schema.sql
-- PostgreSQL schema for CRM / Sweet Shop project
-- Enables pgcrypto for gen_random_uuid()
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- USERS
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'USER',          -- allowed: 'USER', 'ADMIN'
  name TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT users_role_check CHECK (role IN ('USER','ADMIN'))
);

-- SWEETS
CREATE TABLE IF NOT EXISTS sweets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT,
  category TEXT,
  price NUMERIC(10,2) NOT NULL DEFAULT 0.00, -- price in your currency; enforce non-negative below
  quantity INTEGER NOT NULL DEFAULT 0,       -- current stock count
  image_url TEXT,                            -- URL returned by Cloudinary
  metadata JSONB,                            -- optional free-form metadata
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT sweets_price_check CHECK (price >= 0),
  CONSTRAINT sweets_quantity_check CHECK (quantity >= 0)
);

-- PURCHASES (history of purchases)
CREATE TABLE IF NOT EXISTS purchases (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  sweet_id UUID NOT NULL,
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  unit_price NUMERIC(10,2) NOT NULL CHECK (unit_price >= 0), -- snapshot of price at purchase time
  total_price NUMERIC(12,2) NOT NULL CHECK (total_price >= 0),
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT fk_purchases_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
  CONSTRAINT fk_purchases_sweet FOREIGN KEY (sweet_id) REFERENCES sweets (id) ON DELETE RESTRICT
);

-- INDEXES to support searches and filters
CREATE INDEX IF NOT EXISTS idx_sweets_name_lower ON sweets (lower(name));
CREATE INDEX IF NOT EXISTS idx_sweets_category ON sweets (category);
CREATE INDEX IF NOT EXISTS idx_sweets_price ON sweets (price);
CREATE INDEX IF NOT EXISTS idx_sweets_created_at ON sweets (created_at);
CREATE INDEX IF NOT EXISTS idx_purchases_user ON purchases (user_id);
CREATE INDEX IF NOT EXISTS idx_purchases_sweet ON purchases (sweet_id);
