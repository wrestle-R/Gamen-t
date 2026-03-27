import { createBrowserClient } from "@supabase/ssr"

const supabaseUrl = process.env.NEXT_PUBLIC_API_URL
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
const hasValidSupabaseUrl =
  typeof supabaseUrl === "string" && /^(http|https):\/\//.test(supabaseUrl)
const hasSupabaseAnonKey = typeof supabaseAnonKey === "string" && supabaseAnonKey.length > 0

export const isSupabaseConfigured = hasValidSupabaseUrl && hasSupabaseAnonKey
export const supabaseConfigError =
  "Supabase is not configured. Set API_URL and SUPABASE_ANON_KEY in .env, then restart the dev server."

export const supabase = createBrowserClient(
  hasValidSupabaseUrl ? supabaseUrl : "https://example.invalid",
  hasSupabaseAnonKey ? supabaseAnonKey : "public-anon-key-placeholder"
)
