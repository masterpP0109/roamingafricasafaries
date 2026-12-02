import { NextRequest } from "next/server";
import { PaymentProvider } from "@prisma/client";
import { settleVerifiedGatewayCallback } from "@/lib/payments/settlement";

export async function POST(request: NextRequest) {
  const contentType = request.headers.get("content-type") || "";
  let payload: Record<string, string> = {};
  if (contentType.includes("application/json")) {
    payload = (await request.json().catch(() => ({}))) as Record<string, string>;
  } else {
    const text = await request.text();
    payload = Object.fromEntries(new URLSearchParams(text));
  }

  return settleVerifiedGatewayCallback({
    provider: PaymentProvider.DPO_PAY,
    payload,
  });
}
