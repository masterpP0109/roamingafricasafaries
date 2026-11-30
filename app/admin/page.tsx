import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getAuthenticatedUser } from "@/lib/auth";
import { AdminConsoleClient } from "@/components/admin/AdminConsoleClient";

export const metadata: Metadata = {
  title: "Operations CMS",
  robots: { index: false, follow: false },
};

async function AdminGate() {
  const user = await getAuthenticatedUser();
  if (!user || user.role === "CUSTOMER") {
    redirect("/admin/login");
  }
  return <AdminConsoleClient user={user} />;
}

export default function AdminPage() {
  return (
    <Suspense fallback={<div className="p-16 text-center text-sm">Verifying staff session...</div>}>
      <AdminGate />
    </Suspense>
  );
}
