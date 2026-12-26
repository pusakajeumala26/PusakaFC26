import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireReceiptReviewer } from "@/lib/receipt-auth";
import { signReceiptImageUrl } from "@/lib/receipt-service";

export async function GET() {
  const auth = await requireReceiptReviewer();
  if (auth) return auth;
  const rows = await db.paymentReceipt.findMany({
    where: { status: "PENDING_VERIFICATION" },
    orderBy: { createdAt: "asc" },
    include: { registrant: { select: { id: true, fullName: true, backNumber: true } } },
  });
  const data = await Promise.all(
    rows.map(async (row) => ({ ...row, imageUrl: await signReceiptImageUrl(row.imageUrl) }))
  );
  return NextResponse.json({ data });
}
