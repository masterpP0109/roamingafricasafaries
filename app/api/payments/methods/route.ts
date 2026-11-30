import { NextResponse } from "next/server";
import { listPaymentMethodsStatus } from "@/lib/payments/registry";

export async function GET() {
  return NextResponse.json({
    methods: listPaymentMethodsStatus(),
  });
}
