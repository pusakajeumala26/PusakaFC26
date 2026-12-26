import { NextResponse } from "next/server";
import {
  createSuperAdminSessionToken,
  getClientIP,
  getSuperAdminPassword,
  secretsMatch,
  setPublicSuperAdminSessionCookie,
} from "@/lib/auth";
import { SUPER_ADMIN_LOCK_MS, SUPER_ADMIN_MAX_ATTEMPTS } from "@/lib/constants";
import { databaseUnavailableResponse } from "@/lib/database-error";
import { clearRateLimit, consumeRateLimit, rateLimitStatus } from "@/lib/rate-limit";

async function handlePost(req: Request) {
  let body: { password?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Body tidak valid." }, { status: 400 });
  }

  const expected = getSuperAdminPassword();
  if (!expected) {
    return NextResponse.json(
      { error: "Password super admin belum dikonfigurasi." },
      { status: 503 }
    );
  }
  const key = `super:${getClientIP(req)}`;
  const locked = (retryAfter: number) =>
    NextResponse.json(
      { error: "Super Admin Mode sedang diblokir.", code: "SUPER_ADMIN_LOCKED", retryAfter },
      { status: 429 }
    );

  const rl = await consumeRateLimit(key, SUPER_ADMIN_MAX_ATTEMPTS, SUPER_ADMIN_LOCK_MS);
  if (rl.locked) return locked(rl.retryAfterMs);

  if (!secretsMatch(typeof body?.password === "string" ? body.password : "", expected)) {
    const state = await rateLimitStatus(key, SUPER_ADMIN_MAX_ATTEMPTS, SUPER_ADMIN_LOCK_MS);
    return NextResponse.json(
      {
        error: "Password super admin salah.",
        code: state.locked ? "SUPER_ADMIN_LOCKED" : "SUPER_ADMIN_INVALID",
        retryAfter: state.retryAfterMs,
      },
      { status: state.locked ? 429 : 401 }
    );
  }

  await clearRateLimit(key);
  await setPublicSuperAdminSessionCookie(createSuperAdminSessionToken());
  return NextResponse.json({ ok: true });
}

export async function POST(req: Request) {
  try {
    return await handlePost(req);
  } catch (error) {
    return databaseUnavailableResponse("super admin verify", error);
  }
}
