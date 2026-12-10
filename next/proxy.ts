import { createServerClient } from "@supabase/ssr"
import { NextResponse, type NextRequest } from "next/server"

export async function proxy(request: NextRequest) {
  const url = process.env.API_URL
  const key = process.env.SUPABASE_ANON_KEY
  const cookies = request.cookies.getAll()
  let response = NextResponse.next({ request })

  if (
    !url ||
    !key ||
    !cookies.some(
      ({ name }) => name.startsWith("sb-") && name.includes("-auth-token")
    )
  ) {
    return response
  }

  try {
    const supabase = createServerClient(url, key, {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll(values) {
          values.forEach(({ name, value }) => request.cookies.set(name, value))
          response = NextResponse.next({ request })
          values.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options)
          )
        },
      },
    })
    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (user) {
      const redirect = NextResponse.redirect(new URL("/games", request.url))
      for (const cookie of response.cookies.getAll())
        redirect.cookies.set(cookie)
      return redirect
    }
  } catch {
    // The public auth pages can still show a recoverable form when Auth is down.
  }

  return response
}

export const config = { matcher: ["/login", "/register"] }
