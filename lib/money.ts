export function formatUsd(cents: number | null | undefined): string {
  if (cents === null || cents === undefined) {
    return "Tailored on request";
  }
  const dollars = cents / 100;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: cents % 100 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(dollars);
}

export function calculatePercentageCents(amountCents: number, percent: number): number {
  if (amountCents < 0 || percent < 0 || percent > 100) {
    throw new Error("Invalid monetary percentage inputs");
  }
  return Math.round((amountCents * percent) / 100);
}

export function computeDepositAndBalance(
  totalCents: number,
  depositPercent: number
): { depositCents: number; balanceCents: number } {
  const depositCents = calculatePercentageCents(totalCents, depositPercent);
  const balanceCents = Math.max(0, totalCents - depositCents);
  return { depositCents, balanceCents };
}

export function computeRemainingBalance(totalCents: number, paidCents: number): number {
  return Math.max(0, totalCents - paidCents);
}
