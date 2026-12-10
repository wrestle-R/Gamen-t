"use client"

import Link from "next/link"
import { useEffect, useState } from "react"

import { isSupabaseConfigured, supabase } from "@/lib/supabase/client"

export function AccountControl() {
  const [account, setAccount] = useState<{ email?: string } | null | undefined>(
    undefined
  )
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")

  useEffect(() => {
    if (!isSupabaseConfigured) return
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setAccount(session ? { email: session.user.email } : null)
    })
    return () => subscription.unsubscribe()
  }, [])

  if (!isSupabaseConfigured) return null
  if (account === undefined)
    return <span aria-hidden="true" className="min-h-11 w-24" />

  async function signOut() {
    setBusy(true)
    setError("")
    try {
      const { error } = await supabase.auth.signOut({ scope: "local" })
      if (error) setError("Couldn’t sign out. Try again.")
    } catch {
      setError("Couldn’t reach accounts. Try again.")
    } finally {
      setBusy(false)
    }
  }

  const style =
    "glass-surface inline-flex min-h-11 items-center px-4 py-2 font-mono text-xs uppercase disabled:opacity-60"
  return account ? (
    <div className="flex flex-wrap items-center gap-2">
      <p className="glass-body font-mono text-xs wrap-anywhere">
        {account.email || "Signed in"}
      </p>
      <button className={style} type="button" disabled={busy} onClick={signOut}>
        {busy ? "Signing out…" : "Sign out"}
      </button>
      {error && (
        <p role="alert" className="glass-error font-mono text-xs">
          {error}
        </p>
      )}
    </div>
  ) : (
    <Link href="/login" className={style}>
      Sign In
    </Link>
  )
}
