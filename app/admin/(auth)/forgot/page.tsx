import type { Metadata } from "next";
import Link from "next/link";
import { ForgotForm } from "@/components/admin/people";
export const metadata: Metadata = { title: "Reset password" };
export default function Forgot() {
  return <><h1>Reset your password</h1><p>Enter your email and we will send a link to choose a new password.</p><ForgotForm /><p><Link href="/admin/login">Back to sign in</Link></p></>;
}
