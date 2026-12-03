import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { ensureNeonSchema, getNeonSql, isNeonConfigured } from "@/lib/db";

export async function PATCH(request: Request) {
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
    const body = (await request.json()) as {
      hourly_rate?: number;
      default_cooldown_days?: number;
    };

    const hourlyRate = Math.max(1000, Number(body.hourly_rate || 50000));
    const defaultCooldownDays = Math.max(
      1,
      Math.min(365, Math.round(Number(body.default_cooldown_days || 7)))
    );

    await ensureNeonSchema();
    const sql = getNeonSql();

    const rows = await sql`
      INSERT INTO public.user_settings (user_id, hourly_rate, default_cooldown_days, updated_at)
      VALUES (${session.userId}, ${hourlyRate}, ${defaultCooldownDays}, now())
      ON CONFLICT (user_id) DO UPDATE SET
        hourly_rate = EXCLUDED.hourly_rate,
        default_cooldown_days = EXCLUDED.default_cooldown_days,
        updated_at = now()
      RETURNING user_id, hourly_rate, default_cooldown_days
    `;

    const row = rows[0];
    return NextResponse.json({
      settings: {
        user_id: String(row.user_id),
        hourly_rate: Number(row.hourly_rate),
        default_cooldown_days: Number(row.default_cooldown_days),
      },
    });
  } catch (err) {
    console.error("PATCH /api/settings error:", err);
    return NextResponse.json(
      { error: "Gagal menyimpan pengaturan ke Neon." },
      { status: 500 }
    );
  }
}
