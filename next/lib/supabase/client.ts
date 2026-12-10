import { createBrowserClient } from "@supabase/ssr"

const supabaseUrl = process.env.NEXT_PUBLIC_API_URL
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
const hasValidSupabaseUrl = (() => {
  try {
    return ["http:", "https:"].includes(new URL(supabaseUrl ?? "").protocol)
  } catch {
    return false
  }
})()
const hasSupabaseAnonKey =
  typeof supabaseAnonKey === "string" && supabaseAnonKey.length > 0

export const isSupabaseConfigured = hasValidSupabaseUrl && hasSupabaseAnonKey
export const supabaseConfigError =
  "Accounts are unavailable here. You can still play as a guest."

export const supabase = createBrowserClient(
  hasValidSupabaseUrl && supabaseUrl ? supabaseUrl : "https://example.invalid",
  hasSupabaseAnonKey ? supabaseAnonKey : "public-anon-key-placeholder"
)
