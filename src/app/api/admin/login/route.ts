import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { databaseUnavailableResponse } from "@/lib/database-error";
import {
  getAdminPassword,
  createSessionToken,
  setSessionCookie,
  getClientIP,
  secretsMatch,
} from "@/lib/auth";
import { consumeRateLimit, rateLimitStatus, clearRateLimit } from "@/lib/rate-limit";
import { LOGIN_LOCK_MINUTES, LOGIN_LOCK_MS, LOGIN_MAX_ATTEMPTS } from "@/lib/constants";

export async function POST(req: Request) {
  const key = getClientIP(req);

  let body: { password?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Body tidak valid." }, { status: 400 });
  }

  const password = typeof body?.password === "string" ? body.password.trim() : "";
  if (!password) {
    return NextResponse.json(
      { error: "Password wajib diisi." },
      { status: 422 }
    );
  }

  const expected = getAdminPassword();
  if (!expected) {
    return NextResponse.json(
      { error: "Password admin belum dikonfigurasi." },
      { status: 503 }
    );
  }

  let rl;
  try {
    rl = await consumeRateLimit(key, LOGIN_MAX_ATTEMPTS, LOGIN_LOCK_MS);
  } catch (error) {
    return databaseUnavailableResponse("admin login rate limit", error);
  }
  if (rl.locked) {
    const minutes = Math.ceil(rl.retryAfterMs / 60000);
    return NextResponse.json(
      {
        error: `Terlalu banyak percobaan gagal. Coba lagi dalam ${minutes} menit.`,
        locked: true,
        retryAfterMs: rl.retryAfterMs,
      },
      { status: 429 }
    );
  }

  if (!secretsMatch(password, expected)) {
    let remaining = rl.remaining;
    try {
      remaining = (await rateLimitStatus(key, LOGIN_MAX_ATTEMPTS, LOGIN_LOCK_MS)).remaining;
    } catch (error) {
      return databaseUnavailableResponse("admin login rate limit", error);
    }
    return NextResponse.json(
      {
        error:
          remaining > 0
            ? `Password salah. Sisa percobaan: ${remaining}/${LOGIN_MAX_ATTEMPTS}.`
            : `Password salah. Akun terkunci ${LOGIN_LOCK_MINUTES} menit.`,
        remainingAttempts: remaining,
      },
      { status: 401 }
    );
  }

  try {
    await clearRateLimit(key);
  } catch (error) {
    return databaseUnavailableResponse("admin login record", error);
  }
  const token = createSessionToken();
  await setSessionCookie(token);
  return NextResponse.json({ ok: true });
}
