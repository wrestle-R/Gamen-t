import { createServerClient } from "@supabase/ssr"
import { cookies } from "next/headers"

export async function createClient() {
  const cookieStore = await cookies()
  const supabaseUrl = process.env.API_URL
  const supabaseAnonKey = process.env.SUPABASE_ANON_KEY
  const resolvedUrl =
    supabaseUrl && /^(http|https):\/\//.test(supabaseUrl)
      ? supabaseUrl
      : "https://example.invalid"

  return createServerClient(
    resolvedUrl,
    supabaseAnonKey || "public-anon-key-placeholder",
    {
      cookies: {
        getAll() {
          return cookieStore.getAll()
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            )
          } catch {
            // setAll can fail in server components because cookies are read-only.
            // Middleware refreshes the session and handles cookie updates.
          }
        },
      },
    }
  )
}
