import "server-only";
import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { cache } from "react";
import { supabaseAnonKey, supabaseUrl } from "@/lib/env";

/** Acts as the signed-in person. Row Level Security decides what it can reach. Shared within one page render. */
export const serverClient = cache(async () => {
  const jar = await cookies();
  return createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll: () => jar.getAll(),
      setAll: (list) => {
        // Server Components cannot write cookies; proxy.ts refreshes the session for them.
        try { list.forEach(({ name, value, options }) => jar.set(name, value, options)); } catch {}
      },
    },
  });
});

/** Bypasses RLS. Used only to send invitations, after the caller is confirmed as a super admin. */
export function inviteClient() {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  return key ? createClient(supabaseUrl, key, { auth: { persistSession: false, autoRefreshToken: false } }) : null;
}
