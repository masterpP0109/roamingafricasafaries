import { NextRequest } from "next/server";
import { PaymentProvider } from "@prisma/client";
import { settleVerifiedGatewayCallback } from "@/lib/payments/settlement";

export async function POST(request: NextRequest) {
  const json = (await request.json().catch(() => ({}))) as Record<string, string>;
  return settleVerifiedGatewayCallback({
    provider: PaymentProvider.ZB_SMILE_PAY,
    payload: json,
  });
}
