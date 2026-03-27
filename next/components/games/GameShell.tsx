import Link from "next/link"
import type { ReactNode } from "react"

type GameShellProps = {
  title: string
  subtitle: string
  roomCode: string
  userName?: string
  loading?: boolean
  error?: string
  gamePath: string
  children: ReactNode
}

export function GameShell({
  title,
  subtitle,
  roomCode,
  userName,
  loading,
  error,
  gamePath,
  children,
}: GameShellProps) {
  const copyInvite = async () => {
    const url = `${window.location.origin}${gamePath}?room=${roomCode}`
    await navigator.clipboard.writeText(url)
  }

  return (
    <div className="relative flex min-h-svh flex-col overflow-hidden bg-background">
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-20 left-[-5%] h-96 w-96 rounded-full bg-primary/30" />
        <div className="absolute top-40 right-[-10%] h-[30rem] w-[30rem] rounded-full bg-accent/20" />
        <div className="absolute bottom-0 left-1/3 h-64 w-64 rounded-full bg-rose-500/20" />
      </div>

      <header className="relative z-10 mx-4 mt-2 lg:mx-8">
        <nav className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between px-4 md:px-8">
          <Link
            href="/games"
            className="glass-heading font-mono text-lg font-bold tracking-[0.08em]"
          >
            Back to Games
          </Link>
          <p className="glass-surface glass-body px-3 py-1 font-mono text-[10px] tracking-[0.18em] uppercase">
            Room {roomCode || "----"}
          </p>
        </nav>
      </header>

      <main className="relative z-10 mx-auto flex w-full max-w-5xl flex-1 flex-col gap-4 px-4 py-6 md:px-8 md:py-8">
        <section className="glass-base spectacle-grid space-y-3 p-6 md:p-8">
          <h1 className="glass-heading font-serif text-4xl leading-none md:text-6xl">
            {title}
          </h1>
          <p className="glass-body font-mono text-xs tracking-[0.14em] uppercase">
            {subtitle}
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={copyInvite}
              className="glass-surface border border-rose-300/35 bg-rose-500/20 px-4 py-2 font-mono text-xs tracking-[0.14em] text-rose-100 uppercase"
            >
              Copy Invite Link
            </button>
            <p className="glass-body font-mono text-xs">
              You are {userName ?? "..."}
            </p>
          </div>
          {loading ? (
            <p className="glass-body font-mono text-xs">Joining room...</p>
          ) : null}
          {error ? (
            <p className="font-mono text-xs text-destructive">{error}</p>
          ) : null}
        </section>

        {children}
      </main>
    </div>
  )
}
