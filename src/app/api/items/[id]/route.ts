import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { ensureNeonSchema, getNeonSql, isNeonConfigured } from "@/lib/db";
import type { Item, UpdateItemInput } from "@/types/item";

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

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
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
    const { id } = await context.params;
    const patch = (await request.json()) as UpdateItemInput;

    if (
      typeof patch.image_url === "string" &&
      patch.image_url.length > 520_000
    ) {
      return NextResponse.json(
        { error: "Ukuran gambar melebihi batas maksimal (< 300KB)." },
        { status: 413 }
      );
    }

    await ensureNeonSchema();
    const sql = getNeonSql();

    const existingRows = await sql`
      SELECT * FROM public.items
      WHERE id = ${id} AND user_id = ${session.userId}
      LIMIT 1
    `;
    const existing = existingRows[0];
    if (!existing) {
      return NextResponse.json(
        { error: "Barang tidak ditemukan." },
        { status: 404 }
      );
    }

    const nextName =
      patch.name !== undefined ? patch.name.trim() : String(existing.name);
    const nextCategory =
      patch.category !== undefined ? patch.category : String(existing.category);
    const nextPrice =
      patch.price !== undefined ? Number(patch.price) : Number(existing.price);
    const nextStatus =
      patch.status !== undefined ? patch.status : String(existing.status);
    const nextImageUrl =
      patch.image_url !== undefined
        ? patch.image_url
        : existing.image_url
          ? String(existing.image_url)
          : null;
    const nextStorageLocation =
      patch.storage_location !== undefined
        ? patch.storage_location
        : existing.storage_location
          ? String(existing.storage_location)
          : null;
    const nextReason =
      patch.reason_to_buy !== undefined
        ? patch.reason_to_buy
        : existing.reason_to_buy
          ? String(existing.reason_to_buy)
          : null;
    const nextCooldown =
      patch.cooldown_days !== undefined
        ? Number(patch.cooldown_days)
        : Number(existing.cooldown_days ?? 7);
    const nextUnlockDate =
      patch.unlock_date !== undefined
        ? patch.unlock_date
        : existing.unlock_date
          ? new Date(String(existing.unlock_date)).toISOString()
          : null;
    const nextUsageCount =
      patch.usage_count !== undefined
        ? Math.max(0, Math.round(Number(patch.usage_count)))
        : Number(existing.usage_count ?? 0);
    const nextPurchasedAt =
      patch.purchased_at !== undefined
        ? patch.purchased_at
        : existing.purchased_at
          ? new Date(String(existing.purchased_at)).toISOString()
          : null;

    const updatedRows = await sql`
      UPDATE public.items
      SET
        name = ${nextName},
        category = ${nextCategory},
        price = ${nextPrice},
        status = ${nextStatus},
        image_url = ${nextImageUrl},
        storage_location = ${nextStorageLocation},
        reason_to_buy = ${nextReason},
        cooldown_days = ${nextCooldown},
        unlock_date = ${nextUnlockDate},
        usage_count = ${nextUsageCount},
        purchased_at = ${nextPurchasedAt}
      WHERE id = ${id} AND user_id = ${session.userId}
      RETURNING *
    `;

    return NextResponse.json({
      item: normalizeItemRow(updatedRows[0] as Record<string, unknown>),
    });
  } catch (err) {
    console.error("PATCH /api/items/[id] error:", err);
    return NextResponse.json(
      { error: "Gagal memperbarui barang di Neon." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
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
    const { id } = await context.params;
    await ensureNeonSchema();
    const sql = getNeonSql();

    await sql`
      DELETE FROM public.items
      WHERE id = ${id} AND user_id = ${session.userId}
    `;

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("DELETE /api/items/[id] error:", err);
    return NextResponse.json(
      { error: "Gagal menghapus barang dari Neon." },
      { status: 500 }
    );
  }
}
