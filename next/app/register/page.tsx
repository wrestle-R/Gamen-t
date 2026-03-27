"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { FormEvent, useState } from "react"

import { isSupabaseConfigured, supabase, supabaseConfigError } from "@/lib/supabase/client"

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

      router.push("/lobby")
      router.refresh()
    } catch {
      setError("Unable to reach Supabase. If you are using local Supabase, run `supabase start`.")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="relative flex min-h-svh flex-col overflow-hidden bg-background">
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 left-[-10%] h-[35rem] w-[35rem] rounded-full bg-primary/20" />
        <div className="absolute bottom-[-20%] right-[-10%] h-[30rem] w-[30rem] rounded-full bg-accent/20" />
        
        <div className="absolute top-10 left-[10%] h-[20rem] w-[20rem] liquid-glass-blob" />
        <div className="absolute bottom-10 right-[10%] h-[25rem] w-[25rem] liquid-glass-blob" style={{ animationDelay: '-4s' }} />
      </div>

      <header className="relative z-10 mx-4 mt-4 lg:mx-8">
        <nav className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between px-4 md:px-8">
          <Link href="/" className="glass-heading font-mono text-lg font-bold tracking-[0.08em]">
            Gamen&apos;t
          </Link>
          <Link
            href="/login"
            className="glass-surface px-4 py-2 text-xs font-mono uppercase tracking-[0.18em] transition-transform hover:-translate-y-0.5 hover:bg-card/35"
          >
            Login
          </Link>
        </nav>
      </header>

      <main className="relative z-10 flex flex-1 items-center justify-center px-4 py-10">
        <section className="glass-base spectacle-grid w-full max-w-md p-8">
          <p className="font-mono text-xs font-bold tracking-[0.2em] glass-heading">Gamen&apos;t</p>
          <h1 className="mt-4 font-serif text-4xl leading-none glass-heading">Create account</h1>
          <p className="mt-2 font-mono text-xs uppercase tracking-[0.12em] glass-body">Build your squad profile.</p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <label className="block">
              <span className="mb-2 block font-mono text-xs uppercase tracking-wider glass-body">
                Email
              </span>
              <input
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
                className="glass-surface w-full px-3 py-2 font-mono text-sm outline-none focus:outline-none focus:ring-1 focus:ring-white/40 text-foreground placeholder:text-foreground/40"
                placeholder="you@example.com"
              />
            </label>

            <label className="block">
              <span className="mb-2 block font-mono text-xs uppercase tracking-wider glass-body">
                Password
              </span>
              <div className="flex glass-surface">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  required
                  minLength={6}
                  className="w-full bg-transparent px-3 py-2 font-mono text-sm outline-none focus:outline-none text-foreground placeholder:text-foreground/40"
                  placeholder="Min. 6 characters"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((value) => !value)}
                  className="border-l border-white/20 px-3 font-mono text-[10px] uppercase tracking-wider hover:bg-white/10 glass-body transition-colors"
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </label>

            <label className="block">
              <span className="mb-2 block font-mono text-xs uppercase tracking-wider glass-body">
                Confirm Password
              </span>
              <div className="flex glass-surface">
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  required
                  minLength={6}
                  className="w-full bg-transparent px-3 py-2 font-mono text-sm outline-none focus:outline-none text-foreground placeholder:text-foreground/40"
                  placeholder="Repeat password"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword((value) => !value)}
                  className="border-l border-white/20 px-3 font-mono text-[10px] uppercase tracking-wider hover:bg-white/10 glass-body transition-colors"
                >
                  {showConfirmPassword ? "Hide" : "Show"}
                </button>
              </div>
            </label>

            <button
              type="submit"
              disabled={isLoading}
              className="glass-surface w-full px-4 py-3 font-mono text-xs font-semibold uppercase tracking-wider text-primary-foreground transition-transform hover:-translate-y-0.5 hover:bg-white/10 active:scale-95 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isLoading ? "Creating..." : "Create account"}
            </button>

            {error ? (
              <p className="font-mono text-xs text-destructive glass-heading" role="alert">
                {error}
              </p>
            ) : null}

            {message ? <p className="font-mono text-xs text-primary-foreground glass-heading">{message}</p> : null}
          </form>

          <p className="mt-5 font-mono text-xs glass-body">
            Have an account?{" "}
            <Link href="/login" className="glass-heading underline hover:text-primary-foreground/90">
              Sign in
            </Link>
          </p>
        </section>
      </main>
    </div>
  )
}
