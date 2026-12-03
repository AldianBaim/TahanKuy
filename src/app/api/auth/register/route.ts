import { NextResponse } from "next/server";
import { hashPassword, setSessionCookie } from "@/lib/auth";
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
      name?: string;
      email?: string;
      password?: string;
    };

    const name = (body.name || "").trim();
    const email = (body.email || "").trim().toLowerCase();
    const password = body.password || "";

    if (!name || name.length < 2) {
      return NextResponse.json(
        { error: "Nama minimal 2 karakter." },
        { status: 400 }
      );
    }
    if (!email || !email.includes("@")) {
      return NextResponse.json(
        { error: "Format email tidak valid." },
        { status: 400 }
      );
    }
    if (password.length < 6) {
      return NextResponse.json(
        { error: "Password minimal 6 karakter." },
        { status: 400 }
      );
    }

    await ensureNeonSchema();
    const sql = getNeonSql();

    const existing = await sql`
      SELECT id FROM public.users WHERE lower(email) = ${email} LIMIT 1
    `;
    if (existing.length > 0) {
      return NextResponse.json(
        { error: "Email ini sudah terdaftar. Silakan masuk." },
        { status: 409 }
      );
    }

    const passwordHash = hashPassword(password);
    const createdRows = await sql`
      INSERT INTO public.users (email, name, password_hash)
      VALUES (${email}, ${name}, ${passwordHash})
      RETURNING id, email, name
    `;
    const createdUser = createdRows[0];

    await sql`
      INSERT INTO public.user_settings (user_id, hourly_rate, default_cooldown_days)
      VALUES (${createdUser.id}, 50000, 7)
      ON CONFLICT (user_id) DO NOTHING
    `;

    const userSummary = {
      id: String(createdUser.id),
      email: String(createdUser.email),
      name: String(createdUser.name),
      isDemo: false,
    };

    await setSessionCookie(userSummary);

    return NextResponse.json({ user: userSummary }, { status: 201 });
  } catch (err) {
    console.error("Error register:", err);
    return NextResponse.json(
      { error: "Gagal mendaftarkan akun di Neon." },
      { status: 500 }
    );
  }
}
