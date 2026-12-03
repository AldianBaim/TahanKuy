-- ============================================================================
-- TahanKuy - Katalog Koleksi Pribadi & Anti-Impulse Wishlist
-- Neon Serverless PostgreSQL Schema
-- ============================================================================
-- Catatan: Tabel-tabel ini juga akan dibuat otomatis oleh aplikasi saat
-- pertama kali terhubung ke DATABASE_URL, tetapi Anda tetap bisa menjalankan
-- file ini langsung di Neon SQL Editor.

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================================================
-- 1. TABEL users
-- Menyimpan akun pengguna (autentikasi mandiri email & password scrypt)
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL CHECK (char_length(trim(name)) > 0),
  password_hash TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_users_email ON public.users(lower(email));

-- ============================================================================
-- 2. TABEL user_settings
-- Menyimpan preferensi pengguna: nilai jam kerja & durasi masa tunggu default
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.user_settings (
  user_id UUID PRIMARY KEY REFERENCES public.users(id) ON DELETE CASCADE,
  hourly_rate NUMERIC(12, 2) NOT NULL DEFAULT 50000 CHECK (hourly_rate > 0),
  default_cooldown_days INTEGER NOT NULL DEFAULT 7 CHECK (default_cooldown_days >= 1 AND default_cooldown_days <= 365),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ============================================================================
-- 3. TABEL items
-- Menyimpan koleksi dimiliki, anti-impulse wishlist, uang terselamatkan, & terjual
-- Foto hasil kompresi klien (< 300KB WebP/JPEG) disimpan pada kolom image_url
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL CHECK (char_length(trim(name)) > 0),
  category TEXT NOT NULL CHECK (
    category IN (
      'Elektronik & Gadget',
      'Buku & Media',
      'Hobi & Olahraga',
      'Fashion & Sepatu',
      'Perkakas & Rumah',
      'Otomotif',
      'Lainnya'
    )
  ),
  price NUMERIC(14, 2) NOT NULL CHECK (price >= 0),
  status TEXT NOT NULL DEFAULT 'wishlist' CHECK (
    status IN ('owned', 'wishlist', 'saved_money', 'sold')
  ),
  image_url TEXT,
  storage_location TEXT,
  reason_to_buy TEXT,
  cooldown_days INTEGER NOT NULL DEFAULT 7 CHECK (cooldown_days >= 0),
  unlock_date TIMESTAMPTZ,
  usage_count INTEGER NOT NULL DEFAULT 0 CHECK (usage_count >= 0),
  purchased_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_items_user_id ON public.items(user_id);
CREATE INDEX IF NOT EXISTS idx_items_user_status ON public.items(user_id, status);
CREATE INDEX IF NOT EXISTS idx_items_user_category ON public.items(user_id, category);
