"use client"

import Link from "next/link"

import { AccountControl } from "@/components/AccountControl"
import { ThemeSelect } from "@/components/ThemeSelect"

import {
  RoomLaunchControls,
  useRoomLaunch,
} from "@/components/games/RoomLaunchControls"
import { gameCatalog, roomGames } from "@/lib/game-catalog"

const singleDeviceGames = gameCatalog.filter(
  (game) => game.mode === "single-device"
)

export default function GamesPage() {
  const launcher = useRoomLaunch()

  return (
    <div className="relative flex min-h-svh flex-col overflow-hidden bg-background">
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-20 left-[-5%] h-96 w-96 rounded-full bg-primary/30" />
        <div className="absolute top-40 right-[-10%] h-[30rem] w-[30rem] rounded-full bg-accent/20" />
        <div className="absolute -bottom-16 left-1/3 h-72 w-72 rounded-full bg-rose-500/20" />
      </div>

      <header className="relative z-10 mx-4 mt-2 lg:mx-8">
        <nav className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between px-4 md:px-8">
          <Link
            href="/"
            className="glass-heading font-mono text-lg font-bold tracking-[0.08em]"
          >
            Gamen&apos;t
          </Link>
          <div className="flex items-center gap-2">
            <ThemeSelect />
            <Link
              href="/docs"
              className="glass-surface px-4 py-2 font-mono text-xs tracking-[0.16em] uppercase"
            >
              Docs
            </Link>
          </div>
        </nav>
      </header>

      <main className="relative z-10 mx-auto flex w-full max-w-7xl flex-1 flex-col gap-6 px-4 py-6 md:px-8 md:py-8">
        <section className="glass-base spectacle-grid space-y-3 p-6 md:p-8">
          <p className="glass-surface glass-body w-fit px-3 py-1 font-mono text-[10px] tracking-[0.25em] uppercase">
            Live Multiplayer Rooms
          </p>
          <h1 className="glass-heading font-serif text-4xl leading-[0.95] tracking-tight md:text-6xl">
            Join, Create, and Start Instantly
          </h1>
          <p className="glass-body max-w-4xl font-mono text-sm md:text-base">
            Quick Match finds random players. Create Room gives private codes
            for your friends.
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <AccountControl />
            <Link
              href="#solo-games"
              className="glass-surface inline-flex min-h-11 items-center px-4 py-2 font-mono text-xs"
            >
              Solo games
            </Link>
          </div>
        </section>

        <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {roomGames.map((game) => (
            <article
              key={game.id}
              id={game.id}
              className="chaos-card space-y-4 p-5"
            >
              <div className="space-y-1">
                <p className="glass-body font-mono text-[10px] tracking-[0.2em] uppercase">
                  {game.category}
                </p>
                <h2 className="glass-heading font-serif text-3xl">
                  {game.name}
                </h2>
                <p className="glass-body font-mono text-xs">{game.tagline}</p>
              </div>

              <RoomLaunchControls
                gameId={game.id}
                gameName={game.name}
                launcher={launcher}
              />
            </article>
          ))}
        </section>

        <section
          id="solo-games"
          className="glass-base spectacle-grid space-y-4 p-6 md:p-8"
        >
          <p className="glass-surface glass-body w-fit px-3 py-1 font-mono text-[10px] tracking-[0.25em] uppercase">
            Instant Single-Device Games
          </p>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {singleDeviceGames.map((game) => (
              <article key={game.id} className="chaos-card space-y-4 p-5">
                <div className="space-y-1">
                  <p className="glass-body font-mono text-[10px] tracking-[0.2em] uppercase">
                    {game.category}
                  </p>
                  <h2 className="glass-heading font-serif text-3xl">
                    {game.name}
                  </h2>
                  <p className="glass-body font-mono text-xs">{game.tagline}</p>
                </div>
                <Link
                  href={game.route}
                  className="glass-surface glass-action inline-block px-4 py-2 font-mono text-xs tracking-[0.14em] uppercase"
                >
                  Play {game.name}
                </Link>
              </article>
            ))}
          </div>
        </section>
      </main>
    </div>
  )
}
