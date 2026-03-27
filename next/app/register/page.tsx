"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { FormEvent, useEffect, useState } from "react"

import {
  isSupabaseConfigured,
  supabase,
  supabaseConfigError,
} from "@/lib/supabase/client"

export default function RegisterPage() {
  const router = useRouter()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")
  const [message, setMessage] = useState("")

  useEffect(() => {
    if (!isSupabaseConfigured) return

    let mounted = true

    const checkSession = async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession()

      if (mounted && session?.user) {
        router.replace("/games")
      }
    }

    void checkSession()

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        router.replace("/games")
      }
    })

    return () => {
      mounted = false
      subscription.unsubscribe()
    }
  }, [router])

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError("")
    setMessage("")

    if (!isSupabaseConfigured) {
      setError(supabaseConfigError)
      return
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match")
      return
    }

    setIsLoading(true)

    try {
      const signupResponse = await fetch("/api/auth/simple-signup", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      })

      const signupResult = (await signupResponse.json()) as { error?: string }

      if (!signupResponse.ok) {
        setError(signupResult.error || "Unable to create account")
        return
      }

      const { error: signInError } = await supabase.auth.signInWithPassword({
        email,
        password,
      })

      if (signInError) {
        setMessage("Account created. Please sign in.")
        return
      }

      router.push("/games")
      router.refresh()
    } catch {
      setError(
        "Unable to reach Supabase. If you are using local Supabase, run `supabase start`."
      )
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="relative flex min-h-svh flex-col overflow-hidden bg-background">
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 left-[-10%] h-[35rem] w-[35rem] rounded-full bg-primary/20" />
        <div className="absolute right-[-10%] bottom-[-20%] h-[30rem] w-[30rem] rounded-full bg-accent/20" />

        <div className="liquid-glass-blob absolute top-10 left-[10%] h-[20rem] w-[20rem]" />
        <div
          className="liquid-glass-blob absolute right-[10%] bottom-10 h-[25rem] w-[25rem]"
          style={{ animationDelay: "-4s" }}
        />
      </div>

      <header className="relative z-10 mx-4 mt-4 lg:mx-8">
        <nav className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between px-4 md:px-8">
          <Link
            href="/"
            className="glass-heading font-mono text-lg font-bold tracking-[0.08em]"
          >
            Gamen&apos;t
          </Link>
          <Link
            href="/login"
            className="glass-surface px-4 py-2 font-mono text-xs tracking-[0.18em] uppercase transition-transform hover:-translate-y-0.5 hover:bg-card/35"
          >
            Login
          </Link>
        </nav>
      </header>

      <main className="relative z-10 flex flex-1 items-center justify-center px-4 py-10">
        <section className="glass-base spectacle-grid w-full max-w-md p-8">
          <p className="glass-heading font-mono text-xs font-bold tracking-[0.2em]">
            Gamen&apos;t
          </p>
          <h1 className="glass-heading mt-4 font-serif text-4xl leading-none">
            Create account
          </h1>
          <p className="glass-body mt-2 font-mono text-xs tracking-[0.12em] uppercase">
            Build your squad profile.
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <label className="block">
              <span className="glass-body mb-2 block font-mono text-xs tracking-wider uppercase">
                Email
              </span>
              <input
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
                className="glass-surface w-full px-3 py-2 font-mono text-sm text-foreground outline-none placeholder:text-foreground/40 focus:ring-1 focus:ring-white/40 focus:outline-none"
                placeholder="you@example.com"
              />
            </label>

            <label className="block">
              <span className="glass-body mb-2 block font-mono text-xs tracking-wider uppercase">
                Password
              </span>
              <div className="glass-surface flex">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  required
                  minLength={6}
                  className="w-full bg-transparent px-3 py-2 font-mono text-sm text-foreground outline-none placeholder:text-foreground/40 focus:outline-none"
                  placeholder="Min. 6 characters"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((value) => !value)}
                  className="glass-body border-l border-white/20 px-3 font-mono text-[10px] tracking-wider uppercase transition-colors hover:bg-white/10"
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </label>

            <label className="block">
              <span className="glass-body mb-2 block font-mono text-xs tracking-wider uppercase">
                Confirm Password
              </span>
              <div className="glass-surface flex">
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  required
                  minLength={6}
                  className="w-full bg-transparent px-3 py-2 font-mono text-sm text-foreground outline-none placeholder:text-foreground/40 focus:outline-none"
                  placeholder="Repeat password"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword((value) => !value)}
                  className="glass-body border-l border-white/20 px-3 font-mono text-[10px] tracking-wider uppercase transition-colors hover:bg-white/10"
                >
                  {showConfirmPassword ? "Hide" : "Show"}
                </button>
              </div>
            </label>

            <button
              type="submit"
              disabled={isLoading}
              className="glass-surface w-full px-4 py-3 font-mono text-xs font-semibold tracking-wider text-primary-foreground uppercase transition-transform hover:-translate-y-0.5 hover:bg-white/10 active:scale-95 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isLoading ? "Creating..." : "Create account"}
            </button>

            {error ? (
              <p
                className="glass-heading font-mono text-xs text-destructive"
                role="alert"
              >
                {error}
              </p>
            ) : null}

            {message ? (
              <p className="glass-heading font-mono text-xs text-primary-foreground">
                {message}
              </p>
            ) : null}
          </form>

          <p className="glass-body mt-5 font-mono text-xs">
            Have an account?{" "}
            <Link
              href="/login"
              className="glass-heading underline hover:text-primary-foreground/90"
            >
              Sign in
            </Link>
          </p>
        </section>
      </main>
    </div>
  )
}
