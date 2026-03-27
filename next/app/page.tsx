import Link from "next/link"
import { GameLibraryShowcase } from "@/components/GameLibraryShowcase"

export default function Page() {
  return (
    <div className="relative flex min-h-svh flex-col overflow-hidden bg-background">
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-20 left-[-5%] h-96 w-96 rounded-full bg-primary/30" />
        <div className="absolute top-40 right-[-10%] h-[30rem] w-[30rem] rounded-full bg-accent/20" />
        <div className="absolute bottom-0 left-1/4 h-[25rem] w-[25rem] rounded-full bg-secondary/25" />

        <div className="liquid-glass-blob absolute -top-10 left-[5%] h-[20rem] w-[20rem]" />
        <div
          className="liquid-glass-blob absolute top-32 right-[5%] h-[25rem] w-[25rem]"
          style={{ animationDelay: "-3s" }}
        />
        <div
          className="liquid-glass-blob absolute bottom-[5%] left-1/3 h-[22rem] w-[22rem]"
          style={{ animationDelay: "-5s" }}
        />
      </div>

      <header className="relative z-10 mx-4 mt-2 lg:mx-8">
        <nav className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between px-4 md:px-8">
          <p className="glass-heading font-mono text-lg font-bold tracking-[0.08em]">
            Gamen&apos;t
          </p>
          <div className="flex items-center gap-2">
            <Link
              href="/plan"
              className="glass-surface px-4 py-2 font-mono text-xs tracking-[0.18em] uppercase transition-transform hover:-translate-y-0.5 hover:bg-card/35"
            >
              Master Plan
            </Link>
            <Link
              href="/login"
              className="glass-surface px-4 py-2 font-mono text-xs tracking-[0.18em] uppercase transition-transform hover:-translate-y-0.5 hover:bg-card/35"
            >
              Login
            </Link>
            <Link
              href="/register"
              className="glass-surface px-4 py-2 font-mono text-xs font-semibold tracking-[0.18em] text-foreground uppercase shadow-md transition-transform hover:-translate-y-0.5 hover:bg-card/45 hover:shadow-lg"
            >
              Play Now
            </Link>
            <Link
              href="/games"
              className="glass-surface px-4 py-2 font-mono text-xs tracking-[0.18em] uppercase transition-transform hover:-translate-y-0.5 hover:bg-card/35"
            >
              Multiplayer
            </Link>
          </div>
        </nav>
      </header>

      <main className="relative z-10 mx-auto flex w-full max-w-7xl flex-1 flex-col gap-8 px-4 py-6 md:px-8 md:py-8">
        <section className="glass-base relative grid gap-6 overflow-hidden p-6 md:grid-cols-[1.4fr_1fr] md:p-8">
          <div
            className="liquid-glass-blob absolute -top-16 -right-16 h-44 w-44 opacity-70"
            style={{ animationDelay: "-2s" }}
          />
          <div className="space-y-5">
            <p className="glass-body font-mono text-xs tracking-[0.2em] uppercase">
              Browser Party Platform
            </p>
            <h1 className="glass-heading font-serif text-5xl leading-[0.95] tracking-tight md:text-7xl">
              Play Together. Anywhere.
            </h1>
            <p className="glass-body max-w-xl font-mono text-sm md:text-base">
              Gamen&apos;t turns every hangout into a live multiplayer room with
              fast rounds, reactive game boards, and crisp neon-brutalist
              energy.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <Link
                href="/plan"
                className="glass-surface px-6 py-3 font-mono text-xs tracking-[0.18em] uppercase transition-transform hover:-translate-y-0.5 hover:bg-card/35"
              >
                View Full Plan
              </Link>
              <Link
                href="/games"
                className="glass-surface px-6 py-3 font-mono text-xs tracking-[0.18em] uppercase transition-transform hover:-translate-y-0.5 hover:bg-card/35"
              >
                Play Multiplayer
              </Link>
              <Link
                href="/register"
                className="glass-surface px-6 py-3 font-mono text-xs font-semibold tracking-[0.18em] text-foreground uppercase transition-transform hover:-translate-y-0.5 hover:bg-card/45"
              >
                Start Playing
              </Link>
              <a
                href="#games"
                className="glass-surface px-6 py-3 font-mono text-xs tracking-[0.18em] uppercase transition-transform hover:-translate-y-0.5 hover:bg-card/35"
              >
                See Games
              </a>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 self-end">
            <div className="glass-mid p-4 transition-transform hover:-translate-y-0.5">
              <p className="glass-heading font-serif text-3xl">8+</p>
              <p className="glass-body mt-1 font-mono text-xs tracking-wider uppercase">
                Multiplayer Games
              </p>
            </div>
            <div className="glass-mid p-4 transition-transform hover:-translate-y-0.5">
              <p className="glass-heading font-serif text-3xl">Live</p>
              <p className="glass-body mt-1 font-mono text-xs tracking-wider uppercase">
                Realtime Rooms
              </p>
            </div>
            <div className="glass-mid p-4 transition-transform hover:-translate-y-0.5">
              <p className="glass-heading font-serif text-3xl">Web</p>
              <p className="glass-body mt-1 font-mono text-xs tracking-wider uppercase">
                Zero Downloads
              </p>
            </div>
            <div className="glass-mid p-4 transition-transform hover:-translate-y-0.5">
              <p className="glass-heading font-serif text-3xl">Squad</p>
              <p className="glass-body mt-1 font-mono text-xs tracking-wider uppercase">
                Built for Friends
              </p>
            </div>
          </div>
        </section>

        <div className="hidden w-full md:block">
          <GameLibraryShowcase />
        </div>
      </main>

      <footer className="relative z-10 mx-4 mt-auto mb-2 lg:mx-8">
        <div className="mx-auto flex h-10 w-full max-w-7xl items-center justify-between px-4 md:px-8">
          <p className="glass-heading font-mono text-xs font-bold tracking-widest">
            Gamen&apos;t
          </p>
          <p className="glass-body font-mono text-xs">© 2025 Gamen&apos;t</p>
        </div>
      </footer>
    </div>
  )
}
