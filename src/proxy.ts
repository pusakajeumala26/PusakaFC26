import { NextResponse, type NextRequest } from "next/server";

const SAFE_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);

/** Rejects cross-site state-changing API calls (CSRF). */
export function proxy(request: NextRequest) {
  if (SAFE_METHODS.has(request.method)) return NextResponse.next();

  const origin = request.headers.get("origin");
  const host = request.headers.get("x-forwarded-host") || request.headers.get("host");
  let allowed = request.headers.get("sec-fetch-site") !== "cross-site";
  if (origin) {
    try {
      allowed = new URL(origin).host === host;
    } catch {
      allowed = false;
    }
  }
  if (!allowed) {
    return NextResponse.json({ error: "Permintaan ditolak." }, { status: 403 });
  }
  return NextResponse.next();
}

export const config = {
  matcher: "/api/:path*",
};
