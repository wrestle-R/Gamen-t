export type GameId =
  | "tic-tac-toe"
  | "speed-tap"
  | "truth-or-dare"
  | "never-have-i-ever"
  | "one-word-story"
  | "simple-mafia"
  | "typing-race"
  | "reaction-speed-tap"
  | "jeopardy-lite"

type RoomPlayer = {
  id: string
  name: string
  joinedAt: number
  lastSeenAt: number
}

type TicTacToeState = {
  phase: "waiting" | "playing" | "finished"
  board: Array<"X" | "O" | null>
  turn: "X" | "O"
  winner: "X" | "O" | "draw" | null
  symbolByPlayerId: Record<string, "X" | "O">
  scores: Record<string, number>
  rematchVotes: Record<string, boolean>
}

type SpeedTapState = {
  phase: "waiting" | "countdown" | "live" | "finished"
  ready: Record<string, boolean>
  scores: Record<string, number>
  countdownStartAt: number | null
  liveStartAt: number | null
  liveEndAt: number | null
  winnerId: string | null
}

type TypingRaceState = {
  phase: "waiting" | "countdown" | "live" | "finished"
  prompt: string
  ready: Record<string, boolean>
  progress: Record<string, number>
  finishedAt: Record<string, number>
  countdownStartAt: number | null
  liveStartAt: number | null
  winnerId: string | null
}

type ReactionSpeedTapState = {
  phase: "waiting" | "armed" | "live" | "finished"
  ready: Record<string, boolean>
  armedAt: number | null
  liveAt: number | null
  attempts: Record<string, number>
  reactionMs: Record<string, number>
  winnerId: string | null
}

type OneWordStoryState = {
  phase: "waiting" | "playing"
  words: string[]
  turnPlayerId: string | null
}

type TruthOrDareState = {
  phase: "waiting" | "playing"
  turnPlayerId: string | null
  currentPrompt: string | null
  currentType: "truth" | "dare" | null
}

type NeverHaveIEverState = {
  phase: "waiting" | "playing"
  turnPlayerId: string | null
  currentStatement: string | null
}

type SimpleMafiaState = {
  phase: "waiting" | "night" | "day" | "finished"
  startedAt: number | null
  round: number
  roles: Record<string, "mafia" | "villager">
  alive: Record<string, boolean>
  nightVotes: Record<string, string>
  dayVotes: Record<string, string>
  winner: "mafia" | "villagers" | null
}

type JeopardyLiteState = {
  phase: "waiting" | "playing" | "finished"
  currentQuestionId: string | null
  scores: Record<string, number>
  answered: Record<string, boolean>
}

type GameState =
  | TicTacToeState
  | SpeedTapState
  | TypingRaceState
  | ReactionSpeedTapState
  | OneWordStoryState
  | TruthOrDareState
  | NeverHaveIEverState
  | SimpleMafiaState
  | JeopardyLiteState

type Room = {
  code: string
  gameId: GameId
  players: RoomPlayer[]
  createdAt: number
  updatedAt: number
  state: GameState
}

const MAX_PLAYERS = 2
const ROOM_TTL_MS = 2 * 60 * 60 * 1000
const PLAYER_STALE_MS = 90 * 1000

const store = globalThis as typeof globalThis & {
  __gaymerRooms?: Map<string, Room>
}

const rooms = store.__gaymerRooms ?? new Map<string, Room>()
store.__gaymerRooms = rooms

const GAME_IDS: GameId[] = [
  "tic-tac-toe",
  "speed-tap",
  "truth-or-dare",
  "never-have-i-ever",
  "one-word-story",
  "simple-mafia",
  "typing-race",
  "reaction-speed-tap",
  "jeopardy-lite",
]

const TRUTH_PROMPTS = [
  "What is your most embarrassing gaming moment?",
  "Which friend here do you trust least in a clutch?",
  "What is one habit you wish you could delete?",
]

const DARE_PROMPTS = [
  "Talk like a sports commentator for 30 seconds.",
  "Do 10 air high-fives to imaginary fans.",
  "Send a hype message in all caps to the room.",
]

const NHIE_STATEMENTS = [
  "Never have I ever rage quit a game.",
  "Never have I ever blamed lag for a bad play.",
  "Never have I ever stayed awake all night gaming.",
]

const TYPING_PROMPTS = [
  "fast fingers win fair races",
  "small steps build big momentum",
  "team play beats solo ego",
]

const JEOPARDY_QUESTIONS = [
  {
    id: "q1",
    clue: "This planet is known as the Red Planet.",
    answer: "mars",
    value: 100,
  },
  { id: "q2", clue: "2 + 2 * 2 equals this number.", answer: "6", value: 100 },
  {
    id: "q3",
    clue: "The largest mammal on Earth.",
    answer: "blue whale",
    value: 200,
  },
]

function key(gameId: GameId, roomCode: string) {
  return `${gameId}:${roomCode.toUpperCase()}`
}

function randomCode() {
  return Math.random().toString(36).slice(2, 8).toUpperCase()
}

function pickOne<T>(values: T[]): T {
  return values[Math.floor(Math.random() * values.length)]
}

function nextRoomCode(gameId: GameId) {
  let code = randomCode()
  while (rooms.has(key(gameId, code))) {
    code = randomCode()
  }
  return code
}

function now() {
  return Date.now()
}

function isRoundGame(gameId: GameId) {
  return (
    gameId === "tic-tac-toe" ||
    gameId === "speed-tap" ||
    gameId === "typing-race" ||
    gameId === "reaction-speed-tap"
  )
}

function maxPlayersFor(gameId: GameId) {
  return isRoundGame(gameId) ? 2 : 8
}

function playerNames(room: Room) {
  return room.players.map((player) => player.name)
}

function rotateTurn(room: Room, currentId: string | null) {
  if (!room.players.length) return null
  if (!currentId) return room.players[0]?.id ?? null
  const idx = room.players.findIndex((player) => player.id === currentId)
  if (idx === -1) return room.players[0]?.id ?? null
  return room.players[(idx + 1) % room.players.length]?.id ?? null
}

function prune() {
  const current = now()

  rooms.forEach((room, roomKey) => {
    if (current - room.updatedAt > ROOM_TTL_MS) {
      rooms.delete(roomKey)
      return
    }

    room.players = room.players.filter(
      (player) => current - player.lastSeenAt < PLAYER_STALE_MS
    )
    if (room.players.length === 0) {
      rooms.delete(roomKey)
      return
    }

    room.updatedAt = current
  })
}

function initialState(gameId: GameId): GameState {
  if (gameId === "tic-tac-toe") {
    return {
      phase: "waiting",
      board: Array(9).fill(null),
      turn: "X",
      winner: null,
      symbolByPlayerId: {},
      scores: {},
      rematchVotes: {},
    }
  }

  if (gameId === "speed-tap") {
    return {
      phase: "waiting",
      ready: {},
      scores: {},
      countdownStartAt: null,
      liveStartAt: null,
      liveEndAt: null,
      winnerId: null,
    }
  }

  if (gameId === "typing-race") {
    return {
      phase: "waiting",
      prompt: pickOne(TYPING_PROMPTS),
      ready: {},
      progress: {},
      finishedAt: {},
      countdownStartAt: null,
      liveStartAt: null,
      winnerId: null,
    }
  }

  if (gameId === "reaction-speed-tap") {
    return {
      phase: "waiting",
      ready: {},
      armedAt: null,
      liveAt: null,
      attempts: {},
      reactionMs: {},
      winnerId: null,
    }
  }

  if (gameId === "one-word-story") {
    return {
      phase: "waiting",
      words: [],
      turnPlayerId: null,
    }
  }

  if (gameId === "truth-or-dare") {
    return {
      phase: "waiting",
      turnPlayerId: null,
      currentPrompt: null,
      currentType: null,
    }
  }

  if (gameId === "never-have-i-ever") {
    return {
      phase: "waiting",
      turnPlayerId: null,
      currentStatement: null,
    }
  }

  if (gameId === "simple-mafia") {
    return {
      phase: "waiting",
      startedAt: null,
      round: 0,
      roles: {},
      alive: {},
      nightVotes: {},
      dayVotes: {},
      winner: null,
    }
  }

  return {
    phase: "waiting",
    currentQuestionId: null,
    scores: {},
    answered: {},
  }
}

function ensureTicTacToeSymbols(room: Room) {
  const state = room.state as TicTacToeState
  const playerA = room.players[0]
  const playerB = room.players[1]

  if (playerA) {
    state.symbolByPlayerId[playerA.id] = "X"
    state.scores[playerA.id] = state.scores[playerA.id] ?? 0
  }
  if (playerB) {
    state.symbolByPlayerId[playerB.id] = "O"
    state.scores[playerB.id] = state.scores[playerB.id] ?? 0
  }

  if (room.players.length === MAX_PLAYERS && state.phase === "waiting") {
    state.phase = "playing"
  }
}

function ensureSpeedTapScores(room: Room) {
  const state = room.state as SpeedTapState
  for (const player of room.players) {
    state.scores[player.id] = state.scores[player.id] ?? 0
    state.ready[player.id] = state.ready[player.id] ?? false
  }
}

function ensureTypingRaceState(room: Room) {
  const state = room.state as TypingRaceState
  for (const player of room.players) {
    state.ready[player.id] = state.ready[player.id] ?? false
    state.progress[player.id] = state.progress[player.id] ?? 0
    state.finishedAt[player.id] = state.finishedAt[player.id] ?? 0
  }
}

function ensureReactionState(room: Room) {
  const state = room.state as ReactionSpeedTapState
  for (const player of room.players) {
    state.ready[player.id] = state.ready[player.id] ?? false
    state.attempts[player.id] = state.attempts[player.id] ?? 0
    state.reactionMs[player.id] = state.reactionMs[player.id] ?? 0
  }
}

function ensureSocialState(room: Room) {
  if (room.gameId === "one-word-story") {
    const state = room.state as OneWordStoryState
    if (!state.turnPlayerId && room.players[0]) {
      state.turnPlayerId = room.players[0].id
      state.phase = "playing"
    }
  }

  if (room.gameId === "truth-or-dare") {
    const state = room.state as TruthOrDareState
    if (!state.turnPlayerId && room.players[0]) {
      state.turnPlayerId = room.players[0].id
      state.phase = "playing"
    }
  }

  if (room.gameId === "never-have-i-ever") {
    const state = room.state as NeverHaveIEverState
    if (!state.turnPlayerId && room.players[0]) {
      state.turnPlayerId = room.players[0].id
      state.phase = "playing"
    }
  }

  if (room.gameId === "simple-mafia") {
    const state = room.state as SimpleMafiaState
    for (const player of room.players) {
      state.alive[player.id] = state.alive[player.id] ?? true
    }
  }

  if (room.gameId === "jeopardy-lite") {
    const state = room.state as JeopardyLiteState
    for (const player of room.players) {
      state.scores[player.id] = state.scores[player.id] ?? 0
    }
  }
}

function initializeForGame(room: Room) {
  if (room.gameId === "tic-tac-toe") {
    ensureTicTacToeSymbols(room)
    return
  }
  if (room.gameId === "speed-tap") {
    ensureSpeedTapScores(room)
    return
  }
  if (room.gameId === "typing-race") {
    ensureTypingRaceState(room)
    return
  }
  if (room.gameId === "reaction-speed-tap") {
    ensureReactionState(room)
    return
  }
  ensureSocialState(room)
}

function autoProgressSpeedTap(room: Room) {
  const state = room.state as SpeedTapState
  const current = now()

  if (
    state.phase === "countdown" &&
    state.liveStartAt &&
    current >= state.liveStartAt
  ) {
    state.phase = "live"
    room.updatedAt = current
  }

  if (state.phase === "live" && state.liveEndAt && current >= state.liveEndAt) {
    state.phase = "finished"
    const players = room.players.map((p) => p.id)
    const [a, b] = players
    const aScore = a ? (state.scores[a] ?? 0) : 0
    const bScore = b ? (state.scores[b] ?? 0) : 0
    state.winnerId = aScore === bScore ? null : aScore > bScore ? a : b
    room.updatedAt = current
  }
}

function autoProgressTypingRace(room: Room) {
  const state = room.state as TypingRaceState
  const current = now()
  if (
    state.phase === "countdown" &&
    state.liveStartAt &&
    current >= state.liveStartAt
  ) {
    state.phase = "live"
    room.updatedAt = current
  }
}

function autoProgressReaction(room: Room) {
  const state = room.state as ReactionSpeedTapState
  const current = now()
  if (state.phase === "armed" && state.liveAt && current >= state.liveAt) {
    state.phase = "live"
    room.updatedAt = current
  }
}

function autoProgress(room: Room) {
  if (room.gameId === "speed-tap") {
    autoProgressSpeedTap(room)
  }
  if (room.gameId === "typing-race") {
    autoProgressTypingRace(room)
  }
  if (room.gameId === "reaction-speed-tap") {
    autoProgressReaction(room)
  }
}

function getWinLine(board: TicTacToeState["board"]) {
  const lines = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6],
  ]

  for (const [a, b, c] of lines) {
    if (board[a] && board[a] === board[b] && board[b] === board[c]) {
      return board[a]
    }
  }

  return null
}

function touchPlayer(room: Room, userId: string) {
  const player = room.players.find((item) => item.id === userId)
  if (player) {
    player.lastSeenAt = now()
  }
}

export function createRoom(gameId: GameId, userId: string, userName: string) {
  prune()
  const code = nextRoomCode(gameId)
  const createdAt = now()
  const room: Room = {
    code,
    gameId,
    players: [
      {
        id: userId,
        name: userName,
        joinedAt: createdAt,
        lastSeenAt: createdAt,
      },
    ],
    createdAt,
    updatedAt: createdAt,
    state: initialState(gameId),
  }

  initializeForGame(room)

  rooms.set(key(gameId, code), room)
  return room
}

export function getRoom(gameId: GameId, roomCode: string) {
  prune()
  const room = rooms.get(key(gameId, roomCode))
  if (!room) return null

  autoProgress(room)
  return room
}

export function joinRoom(
  gameId: GameId,
  roomCode: string,
  userId: string,
  userName: string
) {
  const room = getRoom(gameId, roomCode)
  if (!room) return { error: "Room not found." as const }

  const maxPlayers = maxPlayersFor(gameId)
  const existing = room.players.find((player) => player.id === userId)
  if (!existing && room.players.length >= maxPlayers) {
    return { error: "Room is full." as const }
  }

  if (existing) {
    existing.name = userName || existing.name
    existing.lastSeenAt = now()
  } else {
    room.players.push({
      id: userId,
      name: userName,
      joinedAt: now(),
      lastSeenAt: now(),
    })
  }

  initializeForGame(room)
  room.updatedAt = now()
  return { room }
}

export function quickMatch(gameId: GameId, userId: string, userName: string) {
  prune()
  const maxPlayers = maxPlayersFor(gameId)
  const available = [...rooms.values()].find(
    (room) => room.gameId === gameId && room.players.length < maxPlayers
  )

  if (available) {
    const result = joinRoom(gameId, available.code, userId, userName)
    if ("room" in result) {
      return result.room
    }
  }

  return createRoom(gameId, userId, userName)
}

type TicTacToeAction = { type: "move"; cell: number } | { type: "rematch" }

type SpeedTapAction =
  | { type: "toggle_ready" }
  | { type: "tap" }
  | { type: "reset" }

type TypingRaceAction =
  | { type: "toggle_ready" }
  | { type: "submit_progress"; progress: number }
  | { type: "reset" }

type ReactionAction =
  | { type: "toggle_ready" }
  | { type: "tap" }
  | { type: "reset" }

type OneWordStoryAction = { type: "add_word"; word: string }

type TruthOrDareAction =
  | { type: "choose"; choice: "truth" | "dare" }
  | { type: "next_turn" }

type NeverHaveIEverAction = { type: "draw_statement" } | { type: "next_turn" }

type SimpleMafiaAction =
  | { type: "start" }
  | { type: "night_vote"; targetId: string }
  | { type: "day_vote"; targetId: string }

type JeopardyLiteAction =
  | { type: "next_question" }
  | { type: "submit_answer"; answer: string }

type GameAction =
  | TicTacToeAction
  | SpeedTapAction
  | TypingRaceAction
  | ReactionAction
  | OneWordStoryAction
  | TruthOrDareAction
  | NeverHaveIEverAction
  | SimpleMafiaAction
  | JeopardyLiteAction

function applyTicTacToe(room: Room, userId: string, action: GameAction) {
  const state = room.state as TicTacToeState
  if (action.type === "move") {
    if (state.phase !== "playing") {
      return { error: "Match is not currently active." as const }
    }
    if (action.cell < 0 || action.cell > 8) {
      return { error: "Invalid cell." as const }
    }

    const symbol = state.symbolByPlayerId[userId]
    if (!symbol) {
      return { error: "You are not assigned a symbol." as const }
    }

    if (symbol !== state.turn) {
      return { error: "Wait for your turn." as const }
    }

    if (state.board[action.cell] !== null) {
      return { error: "Cell is already occupied." as const }
    }

    state.board[action.cell] = symbol
    state.rematchVotes = {}

    const winner = getWinLine(state.board)
    if (winner) {
      state.phase = "finished"
      state.winner = winner
      const winnerPlayerId = Object.entries(state.symbolByPlayerId).find(
        ([, value]) => value === winner
      )?.[0]
      if (winnerPlayerId) {
        state.scores[winnerPlayerId] = (state.scores[winnerPlayerId] ?? 0) + 1
      }
    } else if (state.board.every(Boolean)) {
      state.phase = "finished"
      state.winner = "draw"
    } else {
      state.turn = state.turn === "X" ? "O" : "X"
    }
  }

  if (action.type === "rematch") {
    if (state.phase !== "finished") {
      return {
        error: "Rematch is available only after a finished match." as const,
      }
    }

    state.rematchVotes[userId] = true
    const playerIds = room.players.map((player) => player.id)
    const allReady =
      playerIds.length === 2 && playerIds.every((id) => state.rematchVotes[id])

    if (allReady) {
      state.board = Array(9).fill(null)
      state.turn = "X"
      state.winner = null
      state.phase = "playing"
      state.rematchVotes = {}
    }
  }

  return { ok: true as const }
}

function applySpeedTap(room: Room, userId: string, action: GameAction) {
  const state = room.state as SpeedTapState
  autoProgressSpeedTap(room)

  if (action.type === "toggle_ready") {
    if (state.phase === "live") {
      return { error: "Cannot toggle ready while race is live." as const }
    }

    state.ready[userId] = !state.ready[userId]
    const playerIds = room.players.map((player) => player.id)
    const allReady =
      playerIds.length === 2 && playerIds.every((id) => state.ready[id])

    if (allReady) {
      const start = now()
      state.phase = "countdown"
      state.countdownStartAt = start
      state.liveStartAt = start + 3000
      state.liveEndAt = start + 13000
      state.winnerId = null
      for (const id of playerIds) {
        state.scores[id] = 0
      }
    }
  }

  if (action.type === "tap") {
    autoProgressSpeedTap(room)
    if (state.phase !== "live") {
      return { error: "Race is not live." as const }
    }

    state.scores[userId] = (state.scores[userId] ?? 0) + 1
  }

  if (action.type === "reset") {
    if (state.phase !== "finished") {
      return { error: "Reset is available only after race ends." as const }
    }

    state.phase = "waiting"
    state.ready = Object.fromEntries(
      room.players.map((player) => [player.id, false])
    )
    state.scores = Object.fromEntries(
      room.players.map((player) => [player.id, 0])
    )
    state.countdownStartAt = null
    state.liveStartAt = null
    state.liveEndAt = null
    state.winnerId = null
  }

  return { ok: true as const }
}

function applyTypingRace(room: Room, userId: string, action: GameAction) {
  const state = room.state as TypingRaceState
  autoProgressTypingRace(room)

  if (action.type === "toggle_ready") {
    if (state.phase === "live") {
      return { error: "Cannot toggle ready while race is live." as const }
    }
    state.ready[userId] = !state.ready[userId]
    const ids = room.players.map((player) => player.id)
    const allReady = ids.length === 2 && ids.every((id) => state.ready[id])
    if (allReady) {
      const start = now()
      state.phase = "countdown"
      state.countdownStartAt = start
      state.liveStartAt = start + 3000
      state.winnerId = null
      state.progress = Object.fromEntries(ids.map((id) => [id, 0]))
      state.finishedAt = {}
      state.prompt = pickOne(TYPING_PROMPTS)
    }
  }

  if (action.type === "submit_progress") {
    if (state.phase !== "live") {
      return { error: "Race is not live." as const }
    }
    const clamped = Math.max(0, Math.min(100, Math.floor(action.progress)))
    state.progress[userId] = Math.max(state.progress[userId] ?? 0, clamped)
    if (state.progress[userId] >= 100 && !state.finishedAt[userId]) {
      state.finishedAt[userId] = now()
      if (!state.winnerId) {
        state.winnerId = userId
        state.phase = "finished"
      }
    }
  }

  if (action.type === "reset") {
    if (state.phase !== "finished") {
      return { error: "Reset is available only after race ends." as const }
    }
    const ids = room.players.map((player) => player.id)
    state.phase = "waiting"
    state.ready = Object.fromEntries(ids.map((id) => [id, false]))
    state.progress = Object.fromEntries(ids.map((id) => [id, 0]))
    state.finishedAt = {}
    state.countdownStartAt = null
    state.liveStartAt = null
    state.winnerId = null
    state.prompt = pickOne(TYPING_PROMPTS)
  }

  return { ok: true as const }
}

function applyReaction(room: Room, userId: string, action: GameAction) {
  const state = room.state as ReactionSpeedTapState
  autoProgressReaction(room)

  if (action.type === "toggle_ready") {
    if (state.phase === "live") {
      return { error: "Cannot toggle ready while live." as const }
    }
    state.ready[userId] = !state.ready[userId]
    const ids = room.players.map((player) => player.id)
    const allReady = ids.length === 2 && ids.every((id) => state.ready[id])
    if (allReady) {
      const start = now()
      const delay = 1500 + Math.floor(Math.random() * 2000)
      state.phase = "armed"
      state.armedAt = start
      state.liveAt = start + delay
      state.attempts = Object.fromEntries(ids.map((id) => [id, 0]))
      state.reactionMs = Object.fromEntries(ids.map((id) => [id, 0]))
      state.winnerId = null
    }
  }

  if (action.type === "tap") {
    if (state.phase === "armed") {
      return { error: "Too early. Wait for LIVE." as const }
    }
    if (state.phase !== "live" || !state.liveAt) {
      return { error: "Round is not live." as const }
    }
    if (state.reactionMs[userId] > 0) {
      return { error: "Reaction already submitted." as const }
    }

    state.attempts[userId] = (state.attempts[userId] ?? 0) + 1
    state.reactionMs[userId] = now() - state.liveAt

    const ids = room.players.map((player) => player.id)
    const submitted = ids.filter((id) => state.reactionMs[id] > 0)
    if (submitted.length === ids.length) {
      const sorted = [...submitted].sort(
        (a, b) =>
          (state.reactionMs[a] ?? 999999) - (state.reactionMs[b] ?? 999999)
      )
      state.winnerId = sorted[0] ?? null
      state.phase = "finished"
    }
  }

  if (action.type === "reset") {
    if (state.phase !== "finished") {
      return { error: "Reset is available only after round ends." as const }
    }
    const ids = room.players.map((player) => player.id)
    state.phase = "waiting"
    state.ready = Object.fromEntries(ids.map((id) => [id, false]))
    state.armedAt = null
    state.liveAt = null
    state.attempts = Object.fromEntries(ids.map((id) => [id, 0]))
    state.reactionMs = Object.fromEntries(ids.map((id) => [id, 0]))
    state.winnerId = null
  }

  return { ok: true as const }
}

function applyOneWordStory(room: Room, userId: string, action: GameAction) {
  const state = room.state as OneWordStoryState
  if (action.type !== "add_word") {
    return { error: "Unsupported action." as const }
  }

  if (room.players.length < 2) {
    return { error: "Need at least 2 players." as const }
  }

  const word = action.word?.trim()
  if (!word || /\s/.test(word)) {
    return { error: "Send exactly one word." as const }
  }

  if (!state.turnPlayerId) {
    state.turnPlayerId = room.players[0]?.id ?? null
  }
  if (state.turnPlayerId !== userId) {
    return { error: "Wait for your turn." as const }
  }

  state.phase = "playing"
  state.words.push(word)
  state.turnPlayerId = rotateTurn(room, userId)
  return { ok: true as const }
}

function applyTruthOrDare(room: Room, userId: string, action: GameAction) {
  const state = room.state as TruthOrDareState
  if (!state.turnPlayerId) {
    state.turnPlayerId = room.players[0]?.id ?? null
  }

  if (action.type === "choose") {
    if (state.turnPlayerId !== userId) {
      return { error: "Wait for your turn." as const }
    }
    state.phase = "playing"
    state.currentType = action.choice
    state.currentPrompt =
      action.choice === "truth" ? pickOne(TRUTH_PROMPTS) : pickOne(DARE_PROMPTS)
    return { ok: true as const }
  }

  if (action.type === "next_turn") {
    if (state.turnPlayerId !== userId) {
      return { error: "Only active player can pass turn." as const }
    }
    state.turnPlayerId = rotateTurn(room, userId)
    state.currentType = null
    state.currentPrompt = null
    return { ok: true as const }
  }

  return { error: "Unsupported action." as const }
}

function applyNeverHaveIEver(room: Room, userId: string, action: GameAction) {
  const state = room.state as NeverHaveIEverState
  if (!state.turnPlayerId) {
    state.turnPlayerId = room.players[0]?.id ?? null
  }

  if (action.type === "draw_statement") {
    if (state.turnPlayerId !== userId) {
      return { error: "Wait for your turn." as const }
    }
    state.phase = "playing"
    state.currentStatement = pickOne(NHIE_STATEMENTS)
    return { ok: true as const }
  }

  if (action.type === "next_turn") {
    if (state.turnPlayerId !== userId) {
      return { error: "Only active player can pass turn." as const }
    }
    state.turnPlayerId = rotateTurn(room, userId)
    state.currentStatement = null
    return { ok: true as const }
  }

  return { error: "Unsupported action." as const }
}

function applySimpleMafia(room: Room, _userId: string, action: GameAction) {
  const state = room.state as SimpleMafiaState
  if (action.type === "start") {
    if (room.players.length < 3) {
      return { error: "Need at least 3 players to start." as const }
    }
    state.phase = "night"
    state.startedAt = now()
    state.round = 1
    state.nightVotes = {}
    state.dayVotes = {}
    state.winner = null
    const ids = room.players.map((player) => player.id)
    const mafiaId = ids[Math.floor(Math.random() * ids.length)]
    state.roles = Object.fromEntries(
      ids.map((id) => [id, id === mafiaId ? "mafia" : "villager"])
    )
    state.alive = Object.fromEntries(ids.map((id) => [id, true]))
    return { ok: true as const }
  }

  if (action.type === "night_vote") {
    if (state.phase !== "night") {
      return { error: "Night vote is not active." as const }
    }
    state.nightVotes[_userId] = action.targetId
    const aliveIds = room.players
      .map((player) => player.id)
      .filter((id) => state.alive[id])
    const votes = Object.values(state.nightVotes)
    if (votes.length >= aliveIds.length) {
      const eliminated = votes[0]
      if (eliminated) {
        state.alive[eliminated] = false
      }
      state.phase = "day"
      state.dayVotes = {}
    }
    return { ok: true as const }
  }

  if (action.type === "day_vote") {
    if (state.phase !== "day") {
      return { error: "Day vote is not active." as const }
    }
    state.dayVotes[_userId] = action.targetId
    const aliveIds = room.players
      .map((player) => player.id)
      .filter((id) => state.alive[id])
    const votes = Object.values(state.dayVotes)
    if (votes.length >= aliveIds.length) {
      const eliminated = votes[0]
      if (eliminated) {
        state.alive[eliminated] = false
      }
      const aliveMafia = aliveIds.filter(
        (id) => state.alive[id] && state.roles[id] === "mafia"
      ).length
      const aliveVillagers = aliveIds.filter(
        (id) => state.alive[id] && state.roles[id] === "villager"
      ).length

      if (aliveMafia === 0) {
        state.phase = "finished"
        state.winner = "villagers"
      } else if (aliveMafia >= aliveVillagers) {
        state.phase = "finished"
        state.winner = "mafia"
      } else {
        state.phase = "night"
        state.round += 1
        state.nightVotes = {}
      }
    }
    return { ok: true as const }
  }

  return { error: "Unsupported action." as const }
}

function applyJeopardyLite(room: Room, userId: string, action: GameAction) {
  const state = room.state as JeopardyLiteState
  if (action.type === "next_question") {
    const available = JEOPARDY_QUESTIONS.filter((q) => !state.answered[q.id])
    if (!available.length) {
      state.phase = "finished"
      state.currentQuestionId = null
      return { ok: true as const }
    }
    state.phase = "playing"
    state.currentQuestionId = available[0].id
    return { ok: true as const }
  }

  if (action.type === "submit_answer") {
    if (!state.currentQuestionId) {
      return { error: "No active question." as const }
    }
    const question = JEOPARDY_QUESTIONS.find(
      (q) => q.id === state.currentQuestionId
    )
    if (!question) {
      return { error: "Question not found." as const }
    }
    if (state.answered[question.id]) {
      return { error: "Question already answered." as const }
    }

    const guess = action.answer.trim().toLowerCase()
    if (guess === question.answer) {
      state.scores[userId] = (state.scores[userId] ?? 0) + question.value
    }
    state.answered[question.id] = true
    state.currentQuestionId = null
    return { ok: true as const }
  }

  return { error: "Unsupported action." as const }
}

export function applyAction(
  gameId: GameId,
  roomCode: string,
  userId: string,
  action: GameAction
) {
  const room = getRoom(gameId, roomCode)
  if (!room) return { error: "Room not found." as const }

  touchPlayer(room, userId)
  const isPlayer = room.players.some((player) => player.id === userId)
  if (!isPlayer) {
    return { error: "Join the room first." as const }
  }

  let result: { ok: true } | { error: string } = { ok: true }
  if (gameId === "tic-tac-toe") {
    result = applyTicTacToe(room, userId, action)
  } else if (gameId === "speed-tap") {
    result = applySpeedTap(room, userId, action)
  } else if (gameId === "typing-race") {
    result = applyTypingRace(room, userId, action)
  } else if (gameId === "reaction-speed-tap") {
    result = applyReaction(room, userId, action)
  } else if (gameId === "one-word-story") {
    result = applyOneWordStory(room, userId, action)
  } else if (gameId === "truth-or-dare") {
    result = applyTruthOrDare(room, userId, action)
  } else if (gameId === "never-have-i-ever") {
    result = applyNeverHaveIEver(room, userId, action)
  } else if (gameId === "simple-mafia") {
    result = applySimpleMafia(room, userId, action)
  } else if (gameId === "jeopardy-lite") {
    result = applyJeopardyLite(room, userId, action)
  }

  if ("error" in result) {
    return result
  }

  room.updatedAt = now()
  return { room }
}

function safeState(gameId: GameId, state: GameState, room: Room) {
  if (gameId !== "simple-mafia") {
    return state
  }
  const mafia = state as SimpleMafiaState
  return {
    ...mafia,
    rolesKnownByHost: Object.fromEntries(
      room.players.map((player) => [
        player.name,
        mafia.roles[player.id] ?? "unknown",
      ])
    ),
  }
}

export function snapshot(room: Room) {
  return {
    code: room.code,
    gameId: room.gameId,
    playerCount: room.players.length,
    maxPlayers: maxPlayersFor(room.gameId),
    players: room.players.map((player) => ({
      id: player.id,
      name: player.name,
    })),
    playerNames: playerNames(room),
    updatedAt: room.updatedAt,
    state: safeState(room.gameId, room.state, room),
  }
}

export function isSupportedGameId(value: string | undefined): value is GameId {
  return !!value && GAME_IDS.includes(value as GameId)
}

export const multiplayerGameCatalog = [
  {
    id: "tic-tac-toe",
    name: "Tic-Tac-Toe Arena",
    mode: "Turn-based",
    players: "2",
    tagline: "Classic strategy with rematches and shared room code play.",
    route: "/games/tic-tac-toe",
  },
  {
    id: "speed-tap",
    name: "Speed Tap Duel",
    mode: "Real-time",
    players: "2",
    tagline: "10-second tap race with synced countdown and winner reveal.",
    route: "/games/speed-tap",
  },
  {
    id: "truth-or-dare",
    name: "Truth or Dare",
    mode: "Party turn-based",
    players: "2-8",
    tagline: "Spin, answer, dare, and score with friends.",
    route: "/games/truth-or-dare",
  },
  {
    id: "never-have-i-ever",
    name: "Never Have I Ever",
    mode: "Party turn-based",
    players: "2-8",
    tagline: "Prompt cards and live group reveal rounds.",
    route: "/games/never-have-i-ever",
  },
  {
    id: "one-word-story",
    name: "One Word Story",
    mode: "Collaborative",
    players: "2-8",
    tagline: "Everyone contributes one word at a time.",
    route: "/games/one-word-story",
  },
  {
    id: "simple-mafia",
    name: "Simple Mafia",
    mode: "Social deduction",
    players: "3-8",
    tagline: "Night/day cycles with basic role assignment.",
    route: "/games/simple-mafia",
  },
  {
    id: "typing-race",
    name: "Typing Race",
    mode: "Real-time",
    players: "2",
    tagline: "Type the phrase fastest with WPM leaderboard.",
    route: "/games/typing-race",
  },
  {
    id: "reaction-speed-tap",
    name: "Reaction Speed Tap",
    mode: "Reflex duel",
    players: "2",
    tagline: "Tap on cue and track fastest reaction time.",
    route: "/games/reaction-speed-tap",
  },
  {
    id: "jeopardy-lite",
    name: "Jeopardy Lite",
    mode: "Trivia",
    players: "2-8",
    tagline: "Simple category tiles with team score tracking.",
    route: "/games/jeopardy-lite",
  },
] as const

export const jeopardyLiteQuestions = JEOPARDY_QUESTIONS
