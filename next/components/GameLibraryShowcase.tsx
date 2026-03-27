import { HugeiconsIcon } from "@hugeicons/react"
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

const games = [
  { icon: AiGameIcon, name: "Truth or Dare", blurb: "Pressure picks. Zero hiding." },
  { icon: SparklesIcon, name: "Never Have I Ever", blurb: "Wild confessions, fast rounds." },
  { icon: PlayCircleIcon, name: "One Word Story", blurb: "Build absurd stories in sync." },
  { icon: Joystick01Icon, name: "Mafia", blurb: "Trust no one. Bluff harder." },
  { icon: TapIcon, name: "Typing Race", blurb: "Speed, chaos, bragging rights." },
  { icon: PuzzleIcon, name: "Reaction Tap", blurb: "Reflex duels with instant rematch." },
  { icon: VoiceIcon, name: "Jeopardy", blurb: "Buzz in, flex knowledge." },
  { icon: GamepadDirectionalIcon, name: "Wordle", blurb: "Daily brain battle mode." },
]

export function GameLibraryShowcase() {
  return (
    <section id="games" className="glass-base spectacle-grid space-y-6 overflow-hidden p-5 md:p-7">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-2">
          <p className="w-fit glass-surface px-3 py-1 font-mono text-[10px] uppercase tracking-[0.25em] glass-body">
            Game Library
          </p>
          <h2 className="font-serif text-3xl md:text-5xl glass-heading">Pick Your Chaos</h2>
        </div>
        <div className="flex items-center gap-2">
          <p className="font-mono text-xs uppercase tracking-[0.2em] glass-body">Scroll to explore</p>
          <span className="glass-surface px-2 py-1 font-mono text-[10px] uppercase tracking-[0.16em] glass-body">
            {games.length} Games
          </span>
        </div>
      </div>

      <div className="chaos-track -mx-1 flex snap-x snap-mandatory gap-4 overflow-x-auto px-1 pb-4">
        {games.map((game, index) => (
          <article
            key={game.name}
            className="chaos-card group relative flex min-h-56 min-w-[17rem] snap-start flex-col justify-between p-5 md:min-w-[19rem]"
          >
            <div className="mb-5 flex items-start justify-between gap-3">
              <span className="glass-surface px-2 py-1 font-mono text-[10px] uppercase tracking-[0.18em] glass-body">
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
              <h3 className="font-mono text-base font-semibold uppercase tracking-wider glass-heading">{game.name}</h3>
              <p className="font-mono text-xs uppercase tracking-[0.12em] glass-body">Room-ready party mode</p>
              <p className="font-mono text-xs glass-body/90">{game.blurb}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}
