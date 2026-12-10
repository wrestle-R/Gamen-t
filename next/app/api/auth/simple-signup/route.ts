import { createClient } from "@supabase/supabase-js"
import { NextResponse } from "next/server"

function error(message: string, status: number) {
  return NextResponse.json({ error: message }, { status })
}

function getAuthUrl(value: string | undefined) {
  try {
    const url = new URL(value ?? "")
    return url.protocol === "http:" || url.protocol === "https:"
      ? url.href
      : null
  } catch {
    return null
  }
}

export async function POST(request: Request) {
  const body: unknown = await request.json().catch(() => null)
  if (!body || typeof body !== "object" || Array.isArray(body))
    return error("Expected a JSON object.", 400)
  const { email, password } = body as Record<string, unknown>
  const address = typeof email === "string" ? email.trim() : ""
  if (address.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address)) {
    return error("Enter a valid email address.", 400)
  }
  if (
    typeof password !== "string" ||
    password.length < 6 ||
    password.length > 72
  ) {
    return error("Use a password between 6 and 72 characters.", 400)
  }

  const url = getAuthUrl(process.env.API_URL)
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !serviceRoleKey) {
    return error(
      "Account creation is unavailable. You can still play as a guest.",
      503
    )
  }

  try {
    const admin = createClient(url, serviceRoleKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    })
    const { error: signupError } = await admin.auth.admin.createUser({
      email: address,
      password,
      email_confirm: true,
    })
    if (!signupError) return NextResponse.json({ ok: true }, { status: 201 })
    if (
      signupError.code === "email_exists" ||
      signupError.code === "user_already_exists"
    ) {
      return error("An account already exists. Sign in instead.", 409)
    }
    if (signupError.status === 429)
      return error("Too many attempts. Try again in a minute.", 429)
    if (
      !signupError.status ||
      signupError.status >= 500 ||
      signupError.status === 401 ||
      signupError.status === 403
    ) {
      return error(
        "Account creation is temporarily unavailable. Try again.",
        503
      )
    }
    return error(signupError.message, 400)
  } catch {
    return error("Account creation is temporarily unavailable. Try again.", 503)
  }
}
