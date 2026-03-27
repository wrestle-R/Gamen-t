import Link from "next/link"

import { docsCatalog } from "@/lib/docs-data"

const multiplayerGames = docsCatalog.multiplayer.map((game) => ({
  category: game.category,
  name: game.name,
  rules: [
    "Create or join a room with code.",
    "Follow turn, timer, and room action rules.",
    "Keep chat and actions respectful.",
    "Use rematch/reset when available.",
  ],
}))

const singleDeviceGames = docsCatalog.singleDevice.map((game) => ({
  category: game.category,
  name: game.name,
  rules: [
    "Single-device mode only.",
    "Complete each round using in-game instructions.",
    "No automation or scripted inputs.",
    "Reset to start a fresh run.",
  ],
}))

const detailedOverrides: Record<string, string[]> = {
  "Truth or Dare": [
    "Create or join a room with code.",
    "Current player chooses Truth or Dare and gets one prompt.",
    "Use Next Turn to rotate to the next player.",
    "Keep prompts respectful and safe for all players.",
  ],
  "Never Have I Ever": [
    "Start in a shared room.",
    "Current player draws one statement.",
    "Discuss and reveal, then pass turn.",
    "No harassment, no personal targeting.",
  ],
  "One Word Story": [
    "Join room and wait for your turn.",
    "Submit exactly one word each turn.",
    "No spam words or abusive language.",
    "Story is collaborative: build on previous words.",
  ],
  "Simple Mafia": [
    "Use 3 to 8 players for best results.",
    "Start game to assign roles and begin cycles.",
    "Night votes and day votes are room actions.",
    "Play fair: no external role reveals.",
  ],
  "Typing Race": [
    "Two players ready up to begin countdown.",
    "Race to complete the prompt first.",
    "Progress updates are tracked in-room.",
    "No macro/automation tools.",
  ],
  "Reaction Speed Tap": [
    "Two players ready up and wait for LIVE.",
    "Early taps are invalid.",
    "Fastest valid reaction wins.",
    "Use reset to run another round.",
  ],
  "Jeopardy Lite": [
    "Start in a room and load a question.",
    "Submit one answer per active clue.",
    "Correct answers add score.",
    "Respect team play and avoid answer spam.",
  ],
  Wordle: [
    "Single-device mode only.",
    "Guess the five-letter word in six tries.",
    "Color hints indicate match quality.",
    "One daily puzzle cadence can be simulated in app flow.",
  ],
}

const withRules = (
  items: Array<{ category: string; name: string; rules: string[] }>
) =>
  items.map((item) => ({
    ...item,
    rules: detailedOverrides[item.name] ?? item.rules,
  }))

const multiplayerGamesWithRules = withRules(multiplayerGames)
const singleDeviceGamesWithRules = withRules(singleDeviceGames)

export default function DocsPage() {
  return (
    <div className="relative flex min-h-svh flex-col overflow-hidden bg-background">
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-20 left-[-5%] h-96 w-96 rounded-full bg-primary/30" />
        <div className="absolute top-40 right-[-10%] h-[30rem] w-[30rem] rounded-full bg-accent/20" />
        <div className="absolute bottom-0 left-1/4 h-[25rem] w-[25rem] rounded-full bg-secondary/25" />
      </div>

      <header className="relative z-10 mx-4 mt-2 lg:mx-8">
        <nav className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between px-4 md:px-8">
          <Link
            href="/"
            className="glass-heading font-mono text-lg font-bold tracking-[0.08em]"
          >
            Gamen&apos;t
          </Link>
          <Link
            href="/games"
            className="glass-surface px-4 py-2 font-mono text-xs tracking-[0.16em] uppercase"
          >
            Games
          </Link>
        </nav>
      </header>

      <main className="relative z-10 mx-auto flex w-full max-w-7xl flex-1 flex-col gap-6 px-4 py-6 md:px-8 md:py-8">
        <section className="glass-base spectacle-grid space-y-4 p-6 md:p-8">
          <p className="glass-surface glass-body w-fit px-3 py-1 font-mono text-[10px] tracking-[0.25em] uppercase">
            Docs
          </p>
          <h1 className="glass-heading font-serif text-4xl leading-[0.95] tracking-tight md:text-6xl">
            Game Rules and Regulations
          </h1>
          <p className="glass-body max-w-4xl font-mono text-sm md:text-base">
            Official quick rules for all implemented games.
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="glass-heading font-serif text-3xl">
            Live Multiplayer Rooms
          </h2>
          <div className="grid gap-4 md:grid-cols-2">
            {multiplayerGamesWithRules.map((game) => (
              <article key={game.name} className="chaos-card space-y-3 p-5">
                <p className="glass-body font-mono text-[10px] tracking-[0.18em] uppercase">
                  {game.category}
                </p>
                <h3 className="glass-heading font-serif text-3xl">
                  {game.name}
                </h3>
                <ul className="space-y-1">
                  {game.rules.map((rule) => (
                    <li key={rule} className="glass-body font-mono text-xs">
                      - {rule}
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="glass-heading font-serif text-3xl">
            Instant Single-Device Games
          </h2>
          <div className="grid gap-4 md:grid-cols-2">
            {singleDeviceGamesWithRules.map((game) => (
              <article key={game.name} className="chaos-card space-y-3 p-5">
                <p className="glass-body font-mono text-[10px] tracking-[0.18em] uppercase">
                  {game.category}
                </p>
                <h3 className="glass-heading font-serif text-3xl">
                  {game.name}
                </h3>
                <ul className="space-y-1">
                  {game.rules.map((rule) => (
                    <li key={rule} className="glass-body font-mono text-xs">
                      - {rule}
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </section>
      </main>
    </div>
  )
}
