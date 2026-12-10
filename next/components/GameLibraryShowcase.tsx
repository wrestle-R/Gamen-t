import Link from "next/link"

import { HugeiconsIcon } from "@hugeicons/react"
import { gameCatalog } from "@/lib/game-catalog"
import {
  AiGameIcon,
  Joystick01Icon,
  PlayCircleIcon,
  PuzzleIcon,
  SparklesIcon,
  TapIcon,
  VoiceIcon,
  GamepadDirectionalIcon,
} from "@hugeicons/core-free-icons"

const iconByIndex = [
  AiGameIcon,
  SparklesIcon,
  PlayCircleIcon,
  Joystick01Icon,
  TapIcon,
  PuzzleIcon,
  VoiceIcon,
  GamepadDirectionalIcon,
] as const

export function GameLibraryShowcase() {
  const games = gameCatalog.map((game, index) => ({
    route: game.route,
    icon: iconByIndex[index % iconByIndex.length],
    name: game.name,
    blurb: game.tagline,
    status: game.mode,
  }))

  return (
    <section
      id="games"
      className="glass-base spectacle-grid space-y-6 overflow-hidden p-5 md:p-7"
    >
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-2">
          <p className="glass-surface glass-body w-fit px-3 py-1 font-mono text-[10px] tracking-[0.25em] uppercase">
            Game Library
          </p>
          <h2 className="glass-heading font-serif text-3xl md:text-5xl">
            Pick Your Chaos
          </h2>
        </div>
        <div className="flex items-center gap-2">
          <p className="glass-body font-mono text-xs tracking-[0.2em] uppercase">
            Scroll to explore
          </p>
          <span className="glass-surface glass-body px-2 py-1 font-mono text-[10px] tracking-[0.16em] uppercase">
            {games.length} Games
          </span>
        </div>
      </div>

      <div className="chaos-track -mx-1 flex snap-x snap-mandatory gap-4 overflow-x-auto px-1 pb-4">
        {games.map((game, index) => (
          <Link
            href={game.route}
            key={game.name}
            className="chaos-card group relative flex min-h-56 min-w-[min(17rem,100%)] snap-start flex-col justify-between p-5 md:min-w-[19rem]"
          >
            <div className="mb-5 flex items-start justify-between gap-3">
              <span className="glass-surface glass-body px-2 py-1 font-mono text-[10px] tracking-[0.18em] uppercase">
                {String(index + 1).padStart(2, "0")}
              </span>
              <HugeiconsIcon
                icon={game.icon}
                size={24}
                className="text-foreground transition-transform duration-200 group-hover:scale-110"
                aria-hidden="true"
              />
            </div>

            <div className="space-y-2">
              <h3 className="glass-heading font-mono text-base font-semibold tracking-wider uppercase">
                {game.name}
              </h3>
              <p className="glass-body font-mono text-xs tracking-[0.12em] uppercase">
                {game.status}
              </p>
              <p className="glass-body font-mono text-xs">{game.blurb}</p>
            </div>
          </Link>
        ))}
      </div>

      <div className="flex flex-wrap gap-3">
        <Link
          href="/docs"
          className="glass-surface px-4 py-2 font-mono text-xs tracking-[0.16em] uppercase"
        >
          Game Docs
        </Link>
        <Link
          href="/games/wordle"
          className="glass-surface px-4 py-2 font-mono text-xs tracking-[0.16em] uppercase"
        >
          Wordle
        </Link>
      </div>
    </section>
  )
}
