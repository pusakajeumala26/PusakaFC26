import { db } from "@/lib/db";

// Database-backed rate limiting, shared by every serverless instance.
// Reuses the AdminLoginAttempt table: "ip" holds "<scope>:<client ip>".

export type RateLimitResult = {
  locked: boolean;
  remaining: number;
  retryAfterMs: number;
};

export async function rateLimitStatus(key: string, max: number, windowMs: number): Promise<RateLimitResult> {
  const recent = await db.adminLoginAttempt.findMany({
    where: { ip: key, success: false, createdAt: { gte: new Date(Date.now() - windowMs) } },
    orderBy: { createdAt: "desc" },
    take: max,
  });
  if (recent.length < max) {
    return { locked: false, remaining: max - recent.length, retryAfterMs: 0 };
  }
  const retryAfterMs = Math.max(recent[recent.length - 1].createdAt.getTime() + windowMs - Date.now(), 0);
  return { locked: retryAfterMs > 0, remaining: 0, retryAfterMs };
}

/**
 * Records the attempt before it is evaluated, so parallel requests cannot all
 * slip through the same check. Returns locked=true when the attempt must be refused.
 */
export async function consumeRateLimit(key: string, max: number, windowMs: number) {
  const before = await rateLimitStatus(key, max, windowMs);
  if (before.locked) return { ...before, attemptId: null };
  const attempt = await db.adminLoginAttempt.create({ data: { ip: key, success: false } });
  const count = await db.adminLoginAttempt.count({
    where: { ip: key, success: false, createdAt: { gte: new Date(Date.now() - windowMs) } },
  });
  return {
    locked: count > max,
    remaining: Math.max(max - count, 0),
    retryAfterMs: count > max ? windowMs : 0,
    attemptId: attempt.id,
  };
}

export async function clearRateLimit(key: string) {
  await db.adminLoginAttempt.deleteMany({ where: { ip: key } });
}
