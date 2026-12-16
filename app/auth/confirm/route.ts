import { NextResponse, type NextRequest } from "next/server";
import { serverClient } from "@/lib/supabase/server";

/** Landing point for invitation and password-reset emails. */
export async function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams;
  const token_hash = q.get("token_hash"), type = q.get("type");
  if (token_hash && (type === "invite" || type === "recovery")) {
    const { error } = await (await serverClient()).auth.verifyOtp({ token_hash, type });
    if (!error) return NextResponse.redirect(new URL("/admin/account?set=1", request.url));
  }
  return NextResponse.redirect(new URL("/admin/login?expired=1", request.url));
}
