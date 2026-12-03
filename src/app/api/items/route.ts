import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { ensureNeonSchema, getNeonSql, isNeonConfigured } from "@/lib/db";
import { ITEM_CATEGORIES, type CreateItemInput, type Item } from "@/types/item";

function normalizeItemRow(row: Record<string, unknown>): Item {
  return {
    id: String(row.id),
    user_id: String(row.user_id),
    name: String(row.name),
    category: row.category as Item["category"],
    price: Number(row.price),
    status: row.status as Item["status"],
    image_url: row.image_url ? String(row.image_url) : null,
    storage_location: row.storage_location
      ? String(row.storage_location)
      : null,
    reason_to_buy: row.reason_to_buy ? String(row.reason_to_buy) : null,
    cooldown_days: Number(row.cooldown_days ?? 7),
    unlock_date: row.unlock_date
      ? new Date(String(row.unlock_date)).toISOString()
      : null,
    usage_count: Number(row.usage_count ?? 0),
    purchased_at: row.purchased_at
      ? new Date(String(row.purchased_at)).toISOString()
      : null,
    created_at: new Date(String(row.created_at)).toISOString(),
  };
}

export async function GET() {
  if (!isNeonConfigured()) {
    return NextResponse.json(
      { error: "DATABASE_URL Neon belum dikonfigurasi." },
      { status: 503 }
    );
  }

  const session = await getSessionUser();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    await ensureNeonSchema();
    const sql = getNeonSql();

    const [itemRows, settingsRows] = await Promise.all([
      sql`
        SELECT * FROM public.items
        WHERE user_id = ${session.userId}
        ORDER BY created_at DESC
      `,
      sql`
        SELECT user_id, hourly_rate, default_cooldown_days
        FROM public.user_settings
        WHERE user_id = ${session.userId}
        LIMIT 1
      `,
    ]);

    let settings = {
      user_id: session.userId,
      hourly_rate: 50000,
      default_cooldown_days: 7,
    };

    if (settingsRows[0]) {
      settings = {
        user_id: String(settingsRows[0].user_id),
        hourly_rate: Number(settingsRows[0].hourly_rate),
        default_cooldown_days: Number(settingsRows[0].default_cooldown_days),
      };
    } else {
      await sql`
        INSERT INTO public.user_settings (user_id, hourly_rate, default_cooldown_days)
        VALUES (${session.userId}, 50000, 7)
        ON CONFLICT (user_id) DO NOTHING
      `;
    }

    return NextResponse.json({
      items: itemRows.map((row) =>
        normalizeItemRow(row as Record<string, unknown>)
      ),
      settings,
    });
  } catch (err) {
    console.error("GET /api/items error:", err);
    return NextResponse.json(
      { error: "Gagal mengambil data dari Neon." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  if (!isNeonConfigured()) {
    return NextResponse.json(
      { error: "DATABASE_URL Neon belum dikonfigurasi." },
      { status: 503 }
    );
  }

  const session = await getSessionUser();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as CreateItemInput;

    const name = (body.name || "").trim();
    const category = body.category;
    const price = Number(body.price);
    const status = body.status === "owned" ? "owned" : "wishlist";
    const cooldownDays =
      status === "wishlist"
        ? Math.max(1, Math.min(365, Math.round(Number(body.cooldown_days ?? 7))))
        : 0;

    if (!name) {
      return NextResponse.json(
        { error: "Nama barang wajib diisi." },
        { status: 400 }
      );
    }
    if (!ITEM_CATEGORIES.includes(category)) {
      return NextResponse.json(
        { error: "Kategori barang tidak valid." },
        { status: 400 }
      );
    }
    if (!Number.isFinite(price) || price < 0) {
      return NextResponse.json(
        { error: "Harga barang tidak valid." },
        { status: 400 }
      );
    }
    if (body.image_url && body.image_url.length > 520_000) {
      return NextResponse.json(
        { error: "Ukuran gambar melebihi batas maksimal (< 300KB)." },
        { status: 413 }
      );
    }

    const nowIso = new Date().toISOString();
    const unlockDate =
      status === "wishlist"
        ? new Date(
            Date.now() + cooldownDays * 24 * 60 * 60 * 1000
          ).toISOString()
        : null;
    const purchasedAt =
      status === "owned" ? body.purchased_at || nowIso : null;

    await ensureNeonSchema();
    const sql = getNeonSql();

    const rows = await sql`
      INSERT INTO public.items (
        user_id,
        name,
        category,
        price,
        status,
        image_url,
        storage_location,
        reason_to_buy,
        cooldown_days,
        unlock_date,
        usage_count,
        purchased_at
      )
      VALUES (
        ${session.userId},
        ${name},
        ${category},
        ${price},
        ${status},
        ${body.image_url || null},
        ${body.storage_location?.trim() || null},
        ${body.reason_to_buy?.trim() || null},
        ${cooldownDays},
        ${unlockDate},
        0,
        ${purchasedAt}
      )
      RETURNING *
    `;

    return NextResponse.json(
      { item: normalizeItemRow(rows[0] as Record<string, unknown>) },
      { status: 201 }
    );
  } catch (err) {
    console.error("POST /api/items error:", err);
    return NextResponse.json(
      { error: "Gagal menyimpan barang ke Neon." },
      { status: 500 }
    );
  }
}
