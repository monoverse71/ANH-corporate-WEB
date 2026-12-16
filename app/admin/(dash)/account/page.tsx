import type { Metadata } from "next";
import { PasswordForm } from "@/components/admin/people";
import { requireAdmin } from "@/lib/admin/auth";
export const metadata: Metadata = { title: "Password" };
export default async function Account({ searchParams }: { searchParams: Promise<{ set?: string }> }) {
  await requireAdmin();
  return <><header className="top"><div><h1>{(await searchParams).set ? "Choose your password" : "Change password"}</h1><p>Use at least 12 characters, and do not reuse a password from another site.</p></div></header><section className="card"><PasswordForm /></section></>;
}
