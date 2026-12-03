import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { ensureNeonSchema, getNeonSql, isNeonConfigured } from "@/lib/db";

export async function GET() {
  const neonConfigured = isNeonConfigured();
  if (!neonConfigured) {
    return NextResponse.json({
      neonConfigured: false,
      user: null,
    });
  }

  const session = await getSessionUser();
  if (!session) {
    return NextResponse.json({
      neonConfigured: true,
      user: null,
    });
  }

  try {
    await ensureNeonSchema();
    const sql = getNeonSql();
    const rows = await sql`
      SELECT id, email, name FROM public.users WHERE id = ${session.userId} LIMIT 1
    `;
    const row = rows[0];
    if (!row) {
      return NextResponse.json({
        neonConfigured: true,
        user: null,
      });
    }

    return NextResponse.json({
      neonConfigured: true,
      user: {
        id: String(row.id),
        email: String(row.email),
        name: String(row.name),
        isDemo: false,
      },
    });
  } catch (err) {
    console.error("Gagal memeriksa sesi Neon:", err);
    return NextResponse.json(
      {
        neonConfigured: true,
        user: null,
        error: "Gagal terhubung ke database Neon.",
      },
      { status: 500 }
    );
  }
}
