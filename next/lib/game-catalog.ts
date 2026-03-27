export type GameMode = "multiplayer" | "single-device"

export type CatalogGame = {
  id: string
  name: string
  category: string
  mode: GameMode
  tagline: string
  route: string
}

export const gameCatalog: CatalogGame[] = [
  {
    id: "truth-or-dare",
    name: "Truth or Dare",
    category: "Party room",
    mode: "multiplayer",
    tagline: "Spin, answer, dare, and score with friends.",
    route: "/games/truth-or-dare",
  },
  {
    id: "never-have-i-ever",
    name: "Never Have I Ever",
    category: "Party room",
    mode: "multiplayer",
    tagline: "Prompt cards and live group reveal rounds.",
    route: "/games/never-have-i-ever",
  },
  {
    id: "one-word-story",
    name: "One Word Story",
    category: "Co-op creative",
    mode: "multiplayer",
    tagline: "Everyone contributes one word at a time.",
    route: "/games/one-word-story",
  },
  {
    id: "simple-mafia",
    name: "Simple Mafia",
    category: "Social deduction",
    mode: "multiplayer",
    tagline: "Night/day cycles with basic role assignment.",
    route: "/games/simple-mafia",
  },
  {
    id: "typing-race",
    name: "Typing Race",
    category: "Real-time typing",
    mode: "multiplayer",
    tagline: "Type the phrase fastest with WPM leaderboard.",
    route: "/games/typing-race",
  },
  {
    id: "reaction-speed-tap",
    name: "Reaction Speed Tap",
    category: "Reflex challenge",
    mode: "multiplayer",
    tagline: "Tap on cue and track fastest reaction time.",
    route: "/games/reaction-speed-tap",
  },
  {
    id: "jeopardy-lite",
    name: "Jeopardy Lite",
    category: "Voice-style quiz board",
    mode: "multiplayer",
    tagline: "Simple category tiles with team score tracking.",
    route: "/games/jeopardy-lite",
  },
  {
    id: "wordle",
    name: "Wordle",
    category: "Word puzzle",
    mode: "single-device",
    tagline: "Guess the secret five-letter word in six tries.",
    route: "/games/wordle",
  },
]

export const gameById = Object.fromEntries(
  gameCatalog.map((game) => [game.id, game])
) as Record<string, CatalogGame>
