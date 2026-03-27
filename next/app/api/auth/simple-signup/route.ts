import { createClient } from "@supabase/supabase-js"
import { NextResponse } from "next/server"

type SimpleSignupPayload = {
  email?: string
  password?: string
}

function isValidHttpUrl(value: string | undefined): value is string {
  if (!value) return false

  try {
    const url = new URL(value)
    return url.protocol === "http:" || url.protocol === "https:"
  } catch {
    return false
  }
}

export async function POST(request: Request) {
  const { email, password } = (await request.json()) as SimpleSignupPayload

  if (!email || !password) {
    return NextResponse.json({ error: "Email and password are required." }, { status: 400 })
  }

  if (password.length < 6) {
    return NextResponse.json(
      { error: "Password must be at least 6 characters long." },
      { status: 400 }
    )
  }

  const supabaseUrl = process.env.API_URL
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY

  if (!isValidHttpUrl(supabaseUrl) || !serviceRoleKey) {
    return NextResponse.json(
      {
        error:
          "Simple signup is not configured. Set API_URL and SUPABASE_SERVICE_ROLE_KEY in .env.",
      },
      { status: 500 }
    )
  }

  const admin = createClient(supabaseUrl, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  })

  const { error } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
  })

  if (error) {
    if (error.status === 422 || /already|exists|registered/i.test(error.message)) {
      return NextResponse.json(
        { error: "Account already exists. Please sign in instead." },
        { status: 409 }
      )
    }

    return NextResponse.json({ error: error.message }, { status: 400 })
  }

  return NextResponse.json({ ok: true })
}
