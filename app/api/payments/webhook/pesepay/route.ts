import { NextRequest } from "next/server";
import { PaymentProvider } from "@prisma/client";
import { processVerifiedGatewayWebhook } from "@/app/api/payments/webhook/paynow/route";

export async function POST(request: NextRequest) {
  const json = (await request.json().catch(() => ({}))) as Record<string, string>;
  return processVerifiedGatewayWebhook({
    provider: PaymentProvider.PESEPAY,
    payload: json,
  });
}
