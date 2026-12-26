import { NextResponse } from "next/server";
import { getClientIP } from "@/lib/auth";
import { SUPER_ADMIN_LOCK_MS, SUPER_ADMIN_MAX_ATTEMPTS } from "@/lib/constants";
import { rateLimitStatus } from "@/lib/rate-limit";
import { databaseUnavailableResponse } from "@/lib/database-error";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try {
    const state = await rateLimitStatus(
      `super:${getClientIP(req)}`,
      SUPER_ADMIN_MAX_ATTEMPTS,
      SUPER_ADMIN_LOCK_MS
    );
    return NextResponse.json({
      locked: state.locked,
      retryAfter: state.retryAfterMs,
    });
  } catch (error) {
    return databaseUnavailableResponse("super admin status", error);
  }
}
