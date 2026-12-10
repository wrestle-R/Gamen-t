export type GameMode = "multiplayer" | "single-device"

export type CatalogGame = {
  id: string
  name: string
  category: string
  mode: GameMode
  tagline: string
  route: string
}

export const gameCatalog = [
  {
    id: "truth-or-dare",
    name: "Truth or Dare",
    category: "Party room",
    mode: "multiplayer",
    tagline: "Take turns choosing a truth or a dare with friends.",
    route: "/games/truth-or-dare",
  },
  {
    id: "never-have-i-ever",
    name: "Never Have I Ever",
    category: "Party room",
    mode: "multiplayer",
    tagline: "Draw a statement, respond privately, and reveal the group tally.",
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
    category: "Trivia",
    mode: "multiplayer",
    tagline: "Race to answer shared clues and tally individual scores.",
    route: "/games/jeopardy-lite",
  },
  {
    id: "tic-tac-toe",
    name: "Tic-Tac-Toe Arena",
    category: "Turn-based duel",
    mode: "multiplayer",
    tagline: "Line up three marks and challenge a friend to a rematch.",
    route: "/games/tic-tac-toe",
  },
  {
    id: "speed-tap",
    name: "Speed Tap Duel",
    category: "Reflex duel",
    mode: "multiplayer",
    tagline: "Ready up and land the most taps in ten seconds.",
    route: "/games/speed-tap",
  },
  {
    id: "wordle",
    name: "Wordle",
    category: "Word puzzle",
    mode: "single-device",
    tagline: "Guess the secret five-letter word in six tries.",
    route: "/games/wordle",
  },
] as const satisfies readonly CatalogGame[]

export const roomGames = gameCatalog.filter(
  (game) => game.mode === "multiplayer"
)
export type RoomGameId = (typeof roomGames)[number]["id"]

const gameById = new Map<string, CatalogGame>(
  gameCatalog.map((game) => [game.id, game])
)

export function findGame(id: string) {
  return gameById.get(id)
}
