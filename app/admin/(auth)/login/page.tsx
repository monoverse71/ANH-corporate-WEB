import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { SignInForm } from "@/components/admin/people";
import { getAdmin } from "@/lib/admin/auth";
export const metadata: Metadata = { title: "Sign in" };
export default async function Login({ searchParams }: { searchParams: Promise<{ expired?: string }> }) {
  if (await getAdmin()) redirect("/admin");
  return <><h1>Sign in</h1>{(await searchParams).expired && <p className="err">That link has expired or was already used. Request a new one.</p>}<SignInForm /><p><Link href="/admin/forgot">Forgot your password?</Link></p></>;
}
