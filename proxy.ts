import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { isSupabaseConfigured, supabaseAnonKey, supabaseUrl } from "@/lib/env";

/**
 * Keeps the session fresh and turns away visitors who are not signed in.
 * This is the first gate only: every page and action checks the role again, and the database enforces it.
 *
 * getClaims verifies the signature of the session token. With Supabase's current signing keys that needs no
 * network call. Projects still on the older shared secret are checked with the Auth server, as before.
 * Sessions that were ended early are caught by getAdmin, which always asks the Auth server.
 */
export async function proxy(request: NextRequest) {
  if (!isSupabaseConfigured) return NextResponse.next();
  let response = NextResponse.next({ request });
  const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (list) => {
        list.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        list.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });
  const { data } = await supabase.auth.getClaims().catch(() => ({ data: null }));
  const open = ["/admin/login", "/admin/forgot"].includes(request.nextUrl.pathname);
  if (!data?.claims?.sub && !open) {
    const to = NextResponse.redirect(new URL("/admin/login", request.url));
    response.cookies.getAll().forEach((c) => to.cookies.set(c));
    return to;
  }
  return response;
}
export const config = { matcher: ["/admin/:path*"] };
