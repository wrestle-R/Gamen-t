import Link from "next/link"
import { redirect } from "next/navigation"

import { SignOutButton } from "@/components/SignOutButton"
import { createClient } from "@/lib/supabase/server"

export default async function LobbyPage() {
  const supabase = await createClient()
  const {
    data: { session },
  } = await supabase.auth.getSession()

  const email = session?.user?.email

  if (!email) {
    redirect("/login")
  }

  return (
    <div className="relative flex min-h-svh flex-col overflow-hidden bg-background">
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 left-[-10%] h-[35rem] w-[35rem] rounded-full bg-primary/20" />
        <div className="absolute right-[-10%] bottom-[-20%] h-[30rem] w-[30rem] rounded-full bg-accent/20" />

        <div className="liquid-glass-blob absolute top-10 right-[10%] h-[20rem] w-[20rem]" />
        <div
          className="liquid-glass-blob absolute bottom-10 left-[10%] h-[25rem] w-[25rem]"
          style={{ animationDelay: "-4s" }}
        />
      </div>

      <header className="relative z-10 mx-4 mt-4 lg:mx-8">
        <nav className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between px-4 md:px-8">
          <p className="glass-heading font-mono text-lg font-bold tracking-[0.08em]">
            Gamen&apos;t
          </p>
          <div className="flex items-center gap-2">
            <Link
              href="/plan"
              className="glass-surface glass-body px-3 py-1 font-mono text-[10px] tracking-[0.2em] uppercase"
            >
              Plan
            </Link>
            <Link
              href="/games"
              className="glass-surface glass-body px-3 py-1 font-mono text-[10px] tracking-[0.2em] uppercase"
            >
              Games
            </Link>
            <p className="glass-body font-mono text-[10px] tracking-[0.2em] uppercase">
              Lobby
            </p>
          </div>
        </nav>
      </header>

      <main className="relative z-10 flex flex-1 items-center justify-center px-4 py-10">
        <section className="glass-base spectacle-grid w-full max-w-2xl p-8 text-center md:p-10">
          <h1 className="glass-heading font-serif text-5xl leading-none md:text-6xl">
            Welcome to Gamen&apos;t
          </h1>
          <p className="glass-body mt-3 font-mono text-xs tracking-[0.15em] uppercase">
            Room command center
          </p>
          <p className="glass-body mt-3 font-mono text-sm">
            You&apos;re in, {email}
          </p>
          <div className="mt-5 flex justify-center">
            <Link
              href="/games"
              className="glass-surface px-4 py-2 font-mono text-xs tracking-[0.16em] uppercase"
            >
              Enter Multiplayer Games
            </Link>
          </div>
          <div className="mt-8 flex justify-center">
            <SignOutButton />
          </div>
        </section>
      </main>
    </div>
  )
}
