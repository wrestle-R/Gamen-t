import Link from "next/link"

import { findGame } from "@/lib/game-catalog"

export default async function VictoryPage({
  searchParams,
}: {
  searchParams: Promise<{ game?: string }>
}) {
  const params = await searchParams
  const game = params.game ? findGame(params.game) : undefined

  return (
    <div className="relative flex min-h-svh flex-col overflow-hidden bg-background">
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-20 left-[-5%] h-96 w-96 rounded-full bg-emerald-400/25" />
        <div className="absolute top-40 right-[-10%] h-[30rem] w-[30rem] rounded-full bg-primary/25" />
        <div className="absolute bottom-0 left-1/4 h-[25rem] w-[25rem] rounded-full bg-accent/20" />
      </div>

      <main className="relative z-10 mx-auto flex min-h-svh w-full max-w-4xl flex-col items-center justify-center gap-6 px-4 py-8 text-center md:px-8">
        <section className="glass-base spectacle-grid w-full space-y-4 p-8 md:p-12">
          <p className="glass-surface glass-body mx-auto w-fit px-3 py-1 font-mono text-[10px] tracking-[0.25em] uppercase">
            Victory
          </p>
          <h1 className="glass-heading font-serif text-5xl leading-[0.9] md:text-7xl">
            You Won
          </h1>
          <p className="glass-body mx-auto max-w-xl font-mono text-sm md:text-base">
            Great round{game ? ` in ${game.name}` : ""}.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            {game && (
              <Link
                href={game.route}
                className="glass-surface glass-action px-5 py-3 font-mono text-xs tracking-[0.16em] uppercase"
              >
                Play Again
              </Link>
            )}
            <Link
              href="/games"
              className="glass-surface px-5 py-3 font-mono text-xs tracking-[0.16em] uppercase"
            >
              Back to Games
            </Link>
            <Link
              href="/docs"
              className="glass-surface px-5 py-3 font-mono text-xs tracking-[0.16em] uppercase"
            >
              View Docs
            </Link>
          </div>
        </section>
      </main>
    </div>
  )
}
