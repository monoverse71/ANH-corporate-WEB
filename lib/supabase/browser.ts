import { createBrowserClient } from "@supabase/ssr";
import { supabaseAnonKey, supabaseUrl } from "@/lib/env";
export const browserClient = () => createBrowserClient(supabaseUrl, supabaseAnonKey);
