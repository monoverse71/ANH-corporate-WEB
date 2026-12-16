export const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";
export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

const explicit = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ?? "";
const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
export const siteUrl = explicit || (vercel ? `https://${vercel}` : "http://localhost:3000");
/** Indexing starts only when the official address has been set on purpose. */
export const isIndexable = Boolean(explicit);
