"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { FormEvent, useState } from "react"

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
      const { data, error: signupError } = await supabase.auth.signUp({
        email: email.trim(),
        password,
      })

      if (signupError) {
        if (signupError.status === 429) {
          setError("Too many attempts. Try again in a minute.")
        } else if (signupError.code === "weak_password") {
          setError("Choose a stronger password and try again.")
        } else {
          setError(
            "Couldn’t create an account. Try signing in or play as a guest."
          )
        }
        return
      }

      if (!data.session) {
        setMessage("Check your email for a confirmation link, then sign in.")
        return
      }

      router.replace("/games")
      router.refresh()
    } catch {
      setError("Couldn’t reach accounts. Try again or play as a guest.")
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
        <nav className="mx-auto flex min-h-16 w-full max-w-7xl flex-wrap items-center justify-between gap-2 py-2 sm:px-4 md:px-8">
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
        <section className="glass-base spectacle-grid w-full max-w-md p-5 sm:p-8">
          <h1 className="glass-heading mt-4 font-serif text-4xl leading-none">
            Create account
          </h1>
          <p className="glass-body mt-2 font-mono text-xs tracking-[0.12em] uppercase">
            Build your squad profile.
          </p>

          {!isSupabaseConfigured && (
            <p role="status" className="glass-error mt-4 font-mono text-xs">
              {supabaseConfigError}
            </p>
          )}
          {isSupabaseConfigured && (
            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <label className="block">
                <span className="glass-body mb-2 block font-mono text-xs tracking-wider uppercase">
                  Email
                </span>
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  required
                  className="glass-surface w-full px-3 py-2 font-mono text-base text-foreground placeholder:text-foreground/65 focus:ring-1 focus:ring-white/40"
                  placeholder="you@example.com"
                />
              </label>

              <div className="block">
                <label
                  htmlFor="password"
                  className="glass-body mb-2 block font-mono text-xs tracking-wider uppercase"
                >
                  Password
                </label>
                <div className="glass-surface password-field flex">
                  <input
                    id="password"
                    autoComplete="new-password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    required
                    minLength={6}
                    className="min-w-0 flex-1 bg-transparent px-3 py-2 font-mono text-base text-foreground placeholder:text-foreground/65"
                    placeholder="Min. 6 characters"
                  />
                  <button
                    type="button"
                    aria-label="Password visibility"
                    aria-pressed={showPassword}
                    onClick={() => setShowPassword((value) => !value)}
                    className="glass-body border-l border-white/20 px-3 font-mono text-[10px] tracking-wider uppercase transition-colors hover:bg-white/10"
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </div>
              </div>

              <div className="block">
                <label
                  htmlFor="confirm-password"
                  className="glass-body mb-2 block font-mono text-xs tracking-wider uppercase"
                >
                  Confirm Password
                </label>
                <div className="glass-surface password-field flex">
                  <input
                    id="confirm-password"
                    autoComplete="new-password"
                    type={showConfirmPassword ? "text" : "password"}
                    value={confirmPassword}
                    onChange={(event) => setConfirmPassword(event.target.value)}
                    required
                    minLength={6}
                    className="min-w-0 flex-1 bg-transparent px-3 py-2 font-mono text-base text-foreground placeholder:text-foreground/65"
                    placeholder="Repeat password"
                  />
                  <button
                    type="button"
                    aria-label="Confirmation password visibility"
                    aria-pressed={showConfirmPassword}
                    onClick={() => setShowConfirmPassword((value) => !value)}
                    className="glass-body border-l border-white/20 px-3 font-mono text-[10px] tracking-wider uppercase transition-colors hover:bg-white/10"
                  >
                    {showConfirmPassword ? "Hide" : "Show"}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading || !isSupabaseConfigured}
                className="glass-surface glass-action w-full px-4 py-3 font-mono text-xs font-semibold tracking-wider uppercase transition-transform hover:-translate-y-0.5 hover:bg-white/10 active:scale-95 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isLoading ? "Creating..." : "Create account"}
              </button>

              {error ? (
                <p className="glass-error font-mono text-xs" role="alert">
                  {error}
                </p>
              ) : null}

              {message ? (
                <p className="glass-heading font-mono text-xs">{message}</p>
              ) : null}
            </form>
          )}

          <Link
            href="/games"
            className={`glass-surface mt-4 min-h-11 items-center px-4 py-2 font-mono text-xs ${isSupabaseConfigured ? "inline-flex" : "glass-action flex w-full justify-center"}`}
          >
            Play as a Guest
          </Link>

          <p className="glass-body mt-5 font-mono text-xs">
            Have an account?{" "}
            <Link
              href="/login"
              className="glass-heading underline hover:text-primary"
            >
              Sign in
            </Link>
          </p>
        </section>
      </main>
    </div>
  )
}
