import { neon, type NeonQueryFunction } from "@neondatabase/serverless";

export function isNeonConfigured(): boolean {
  const url = process.env.DATABASE_URL;
  return Boolean(
    url &&
      (url.startsWith("postgres://") || url.startsWith("postgresql://")) &&
      !url.includes("ep-xxxxx")
  );
}

let cachedSql: NeonQueryFunction<false, false> | null = null;
let schemaInitialized = false;

export function getNeonSql(): NeonQueryFunction<false, false> {
  const url = process.env.DATABASE_URL;
  if (!url || !isNeonConfigured()) {
    throw new Error(
      "DATABASE_URL Neon belum dikonfigurasi pada .env.local."
    );
  }
  if (!cachedSql) {
    cachedSql = neon(url);
  }
  return cachedSql;
}

/**
 * Memastikan tabel users, user_settings, dan items tersedia di Neon PostgreSQL
 * secara idempoten pada koneksi pertama.
 */
export async function ensureNeonSchema(): Promise<void> {
  if (schemaInitialized) return;
  const sql = getNeonSql();

  await sql`CREATE EXTENSION IF NOT EXISTS "pgcrypto"`;

  await sql`
    CREATE TABLE IF NOT EXISTS public.users (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      email TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL CHECK (char_length(trim(name)) > 0),
      password_hash TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now()
    )
  `;

  await sql`
    CREATE INDEX IF NOT EXISTS idx_users_email ON public.users(lower(email))
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS public.user_settings (
      user_id UUID PRIMARY KEY REFERENCES public.users(id) ON DELETE CASCADE,
      hourly_rate NUMERIC(12, 2) NOT NULL DEFAULT 50000 CHECK (hourly_rate > 0),
      default_cooldown_days INTEGER NOT NULL DEFAULT 7 CHECK (default_cooldown_days >= 1 AND default_cooldown_days <= 365),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
    )
  `;

  await sql`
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
    )
  `;

  await sql`CREATE INDEX IF NOT EXISTS idx_items_user_id ON public.items(user_id)`;
  await sql`CREATE INDEX IF NOT EXISTS idx_items_user_status ON public.items(user_id, status)`;
  await sql`CREATE INDEX IF NOT EXISTS idx_items_user_category ON public.items(user_id, category)`;

  // Sinkronisasi constraint kategori jika tabel sudah dibuat sebelum 'Otomotif' ditambahkan
  await sql`
    ALTER TABLE public.items
    DROP CONSTRAINT IF EXISTS items_category_check
  `;
  await sql`
    ALTER TABLE public.items
    ADD CONSTRAINT items_category_check CHECK (
      category IN (
        'Elektronik & Gadget',
        'Buku & Media',
        'Hobi & Olahraga',
        'Fashion & Sepatu',
        'Perkakas & Rumah',
        'Otomotif',
        'Lainnya'
      )
    )
  `;

  schemaInitialized = true;
}
