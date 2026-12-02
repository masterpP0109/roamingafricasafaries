import { NextRequest } from "next/server";
import { PaymentProvider } from "@prisma/client";
import { settleVerifiedGatewayCallback } from "@/lib/payments/settlement";

export async function POST(request: NextRequest) {
  const text = await request.text();
  const payload = Object.fromEntries(new URLSearchParams(text));
  return settleVerifiedGatewayCallback({
    provider: PaymentProvider.PAYNOW,
    payload,
  });
}
