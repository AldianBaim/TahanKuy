import { NextResponse } from "next/server";
import { setSessionCookie, verifyPassword } from "@/lib/auth";
import { ensureNeonSchema, getNeonSql, isNeonConfigured } from "@/lib/db";

export async function POST(request: Request) {
  if (!isNeonConfigured()) {
    return NextResponse.json(
      { error: "DATABASE_URL Neon belum dikonfigurasi." },
      { status: 503 }
    );
  }

  try {
    const body = (await request.json()) as {
      email?: string;
      password?: string;
    };

    const email = (body.email || "").trim().toLowerCase();
    const password = body.password || "";

    if (!email || !password) {
      return NextResponse.json(
        { error: "Email dan password wajib diisi." },
        { status: 400 }
      );
    }

    await ensureNeonSchema();
    const sql = getNeonSql();

    const rows = await sql`
      SELECT id, email, name, password_hash
      FROM public.users
      WHERE lower(email) = ${email}
      LIMIT 1
    `;
    const userRow = rows[0];

    if (
      !userRow ||
      !verifyPassword(password, String(userRow.password_hash))
    ) {
      return NextResponse.json(
        { error: "Email atau password salah." },
        { status: 401 }
      );
    }

    const userSummary = {
      id: String(userRow.id),
      email: String(userRow.email),
      name: String(userRow.name),
      isDemo: false,
    };

    await setSessionCookie(userSummary);

    return NextResponse.json({ user: userSummary });
  } catch (err) {
    console.error("Error login:", err);
    return NextResponse.json(
      { error: "Gagal masuk ke akun Neon." },
      { status: 500 }
    );
  }
}
