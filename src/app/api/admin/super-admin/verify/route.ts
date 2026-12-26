import { NextResponse } from "next/server";
import {
  createSuperAdminSessionToken,
  getSuperAdminPassword,
  getClientIP,
  isAdminAuthenticated,
  secretsMatch,
  setSuperAdminSessionCookie,
} from "@/lib/auth";

import { LOGIN_LOCK_MS, LOGIN_MAX_ATTEMPTS } from "@/lib/constants";
import { databaseUnavailableResponse } from "@/lib/database-error";
import { clearRateLimit, consumeRateLimit } from "@/lib/rate-limit";

async function handlePost(req: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Tidak terautentikasi." }, { status: 401 });
  }

  let body: { password?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Body tidak valid." }, { status: 400 });
  }

  const password = body.password || "";
  if (!getSuperAdminPassword()) {
    return NextResponse.json(
      { error: "Password super admin belum dikonfigurasi." },
      { status: 503 }
    );
  }

  const key = `super-admin:${getClientIP(req)}`;
  const rl = await consumeRateLimit(key, LOGIN_MAX_ATTEMPTS, LOGIN_LOCK_MS);
  if (rl.locked) {
    return NextResponse.json(
      { error: "Terlalu banyak percobaan gagal. Coba lagi nanti.", retryAfter: rl.retryAfterMs },
      { status: 429 }
    );
  }

  if (!secretsMatch(password, getSuperAdminPassword())) {
    return NextResponse.json({ error: "Password super admin salah." }, { status: 401 });
  }

  await clearRateLimit(key);
  await setSuperAdminSessionCookie(createSuperAdminSessionToken());
  return NextResponse.json({ ok: true });
}

export async function POST(req: Request) {
  try {
    return await handlePost(req);
  } catch (error) {
    return databaseUnavailableResponse("admin super verify", error);
  }
}
