import { randomInt, randomUUID } from "node:crypto"

import { roomGames, type RoomGameId } from "../game-catalog"

export type GameId = RoomGameId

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

export type SpeedTapState = {
  phase: "waiting" | "countdown" | "live" | "finished"
  ready: Record<string, boolean>
  scores: Record<string, number>
  countdownStartAt: number | null
  liveStartAt: number | null
  liveEndAt: number | null
  winnerId: string | null
}

export type TypingRaceState = {
  phase: "waiting" | "countdown" | "live" | "finished"
  prompt: string
  ready: Record<string, boolean>
  progress: Record<string, number>
  finishedAt: Record<string, number>
  wordsPerMinute: Record<string, number>
  countdownStartAt: number | null
  liveStartAt: number | null
  winnerId: string | null
}

export type ReactionSpeedTapState = {
  phase: "waiting" | "armed" | "live" | "finished"
  ready: Record<string, boolean>
  armedAt: number | null
  liveAt: number | null
  attempts: Record<string, number>
  reactionMs: Record<string, number | null>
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
  responses: Record<string, boolean>
  revealed: boolean
}

type SimpleMafiaState = {
  phase: "waiting" | "night" | "day" | "finished"
  startedAt: number | null
  round: number
  roles: Record<string, "mafia" | "villager">
  alive: Record<string, boolean>
  dayVotes: Record<string, string>
  winner: "mafia" | "villagers" | null
}

type JeopardyLiteState = {
  phase: "waiting" | "playing" | "finished"
  currentQuestionId: string | null
  questionKey: string | null
  attempted: Record<string, boolean>
  lastResult: { answer: string; playerId: string | null; points: number } | null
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

export type Room = {
  code: string
  gameId: GameId
  visibility: "private" | "public"
  players: RoomPlayer[]
  createdAt: number
  updatedAt: number
  state: GameState
}

type RoomResult =
  | { room: Room; error?: never }
  | { error: string; room?: never }

const MAX_PLAYERS = 2
const MAX_ACTIVE_ROOMS = 512
const MAX_HOSTED_ROOMS = 12
const ROOM_TTL_MS = 2 * 60 * 60 * 1000
const PLAYER_STALE_MS = 90 * 1000
const SPEED_TAP_GRACE_MS = 750
const TYPING_LIMIT_MS = 60_000
const REACTION_LIMIT_MS = 5_000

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
  return randomInt(36 ** 6)
    .toString(36)
    .padStart(6, "0")
    .toUpperCase()
}

function pickOne<T>(values: T[]): T {
  return values[Math.floor(Math.random() * values.length)]
}

function nextRoomCode(rooms: Map<string, Room>) {
  let code = randomCode()
  while ([...rooms.values()].some((room) => room.code === code)) {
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

function prune(rooms: Map<string, Room>) {
  const current = now()

  rooms.forEach((room, roomKey) => {
    const active = room.players.filter(
      (player) => current - player.lastSeenAt < PLAYER_STALE_MS
    )
    if (!active.length || current - room.updatedAt >= ROOM_TTL_MS) {
      rooms.delete(roomKey)
      return
    }
    if (active.length === room.players.length) return

    room.players = active
    room.updatedAt = current
    if (isRoundGame(room.gameId)) {
      room.state = initialState(room.gameId)
    } else if ("turnPlayerId" in room.state) {
      if (
        !active.some(
          (player) =>
            player.id === (room.state as OneWordStoryState).turnPlayerId
        )
      ) {
        room.state.turnPlayerId = active[0].id
        if ("currentPrompt" in room.state) {
          room.state.currentPrompt = null
          room.state.currentType = null
        }
        if ("currentStatement" in room.state) {
          room.state.currentStatement = null
          room.state.responses = {}
          room.state.revealed = false
        }
      }
    } else if (room.gameId === "simple-mafia") {
      room.state = initialState(room.gameId)
    } else if (room.gameId === "jeopardy-lite") {
      const state = room.state as JeopardyLiteState
      state.scores = Object.fromEntries(
        active.map((player) => [player.id, state.scores[player.id] ?? 0])
      )
    }
    initializeForGame(room)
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
      wordsPerMinute: {},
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
      responses: {},
      revealed: false,
    }
  }

  if (gameId === "simple-mafia") {
    return {
      phase: "waiting",
      startedAt: null,
      round: 0,
      roles: {},
      alive: {},
      dayVotes: {},
      winner: null,
    }
  }

  return {
    phase: "waiting",
    currentQuestionId: null,
    questionKey: null,
    attempted: {},
    lastResult: null,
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
    state.reactionMs[player.id] ??= null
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

  if (
    state.phase === "live" &&
    state.liveEndAt &&
    current >= state.liveEndAt + SPEED_TAP_GRACE_MS
  ) {
    state.phase = "finished"
    const players = room.players.map((p) => p.id)
    const [a, b] = players
    const aScore = a ? (state.scores[a] ?? 0) : 0
    const bScore = b ? (state.scores[b] ?? 0) : 0
    state.winnerId = aScore === bScore ? null : aScore > bScore ? a : b
    room.updatedAt = current
  }
}

function highestScore(playerIds: string[], value: (id: string) => number) {
  const [first, second] = [...playerIds].sort((a, b) => value(b) - value(a))
  if (!first || (second && value(first) === value(second))) return null
  return first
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
  if (
    state.phase === "live" &&
    state.liveStartAt &&
    current >= state.liveStartAt + TYPING_LIMIT_MS
  ) {
    state.phase = "finished"
    state.winnerId = highestScore(
      room.players.map((player) => player.id),
      (id) => state.progress[id] ?? 0
    )
    room.updatedAt = current
  }
}

function finishReaction(room: Room, state: ReactionSpeedTapState) {
  const submitted = room.players
    .map((player) => player.id)
    .filter((id) => state.reactionMs[id] != null)
  state.winnerId = highestScore(
    submitted,
    (id) => -(state.reactionMs[id] ?? Infinity)
  )
  state.phase = "finished"
}

function autoProgressReaction(room: Room) {
  const state = room.state as ReactionSpeedTapState
  const current = now()
  if (state.phase === "armed" && state.liveAt && current >= state.liveAt) {
    state.phase = "live"
    room.updatedAt = current
  }
  if (
    state.phase === "live" &&
    state.liveAt &&
    current >= state.liveAt + REACTION_LIMIT_MS
  ) {
    finishReaction(room, state)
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

function touchPlayer(room: Room, userId: string, interval = 0) {
  const player = room.players.find((item) => item.id === userId)
  const current = now()
  if (player && current - player.lastSeenAt >= interval) {
    player.lastSeenAt = current
    room.updatedAt = player.lastSeenAt
  }
  return player
}

export function createRoom(
  rooms: Map<string, Room>,
  gameId: GameId,
  userId: string,
  userName: string,
  visibility: Room["visibility"] = "private"
) {
  prune(rooms)
  if (rooms.size >= MAX_ACTIVE_ROOMS) return null
  let hostedRooms = 0
  for (const room of rooms.values()) {
    if (room.players[0]?.id === userId && ++hostedRooms >= MAX_HOSTED_ROOMS)
      return null
  }
  const code = nextRoomCode(rooms)
  const createdAt = now()
  const room: Room = {
    code,
    gameId,
    visibility,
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

function getRoom(rooms: Map<string, Room>, gameId: GameId, roomCode: string) {
  prune(rooms)
  const room = rooms.get(key(gameId, roomCode))
  if (!room) return null

  autoProgress(room)
  return room
}

export function pollRoom(
  rooms: Map<string, Room>,
  gameId: GameId,
  roomCode: string,
  userId: string
): RoomResult {
  const room = getRoom(rooms, gameId, roomCode)
  if (!room) return { error: "Room not found." as const }
  if (!touchPlayer(room, userId, 10_000))
    return { error: "Join the room first." as const }
  return { room }
}

export function joinRoom(
  rooms: Map<string, Room>,
  gameId: GameId,
  roomCode: string,
  userId: string,
  userName: string
): RoomResult {
  const room = getRoom(rooms, gameId, roomCode)
  if (!room) return { error: "Room not found." as const }

  const maxPlayers = maxPlayersFor(gameId)
  const existing = room.players.find((player) => player.id === userId)
  if (!existing && room.players.length >= maxPlayers) {
    return { error: "Room is full." as const }
  }

  if (!existing && gameId === "simple-mafia" && isMafiaInProgress(room)) {
    return {
      error:
        "A Mafia round is already in progress. Join after it ends." as const,
    }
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

function isMafiaInProgress(room: Room) {
  return (
    room.gameId === "simple-mafia" &&
    (room.state.phase === "day" || room.state.phase === "night")
  )
}

export function quickMatch(
  rooms: Map<string, Room>,
  gameId: GameId,
  userId: string,
  userName: string
) {
  prune(rooms)
  const candidates = [...rooms.values()].filter(
    (room) => room.gameId === gameId && room.visibility === "public"
  )
  const existing = candidates.find((room) =>
    room.players.some((player) => player.id === userId)
  )
  const available =
    existing ??
    candidates.find(
      (room) =>
        room.players.length < maxPlayersFor(gameId) && !isMafiaInProgress(room)
    )
  if (available) {
    const result = joinRoom(rooms, gameId, available.code, userId, userName)
    if (result.room) return result.room
  }

  return createRoom(rooms, gameId, userId, userName, "public")
}

type TicTacToeAction = { type: "move"; cell: number } | { type: "rematch" }

type SpeedTapAction =
  | { type: "toggle_ready" }
  | { type: "tap" }
  | { type: "record_taps"; total: number; round: number }
  | { type: "reset" }

type TypingRaceAction =
  | { type: "toggle_ready" }
  | { type: "submit_text"; text: string; round: number }
  | { type: "reset" }

type ReactionAction =
  | { type: "toggle_ready" }
  | { type: "tap" }
  | { type: "reset" }

type OneWordStoryAction = { type: "add_word"; word: string }

type TruthOrDareAction =
  | { type: "choose"; choice: "truth" | "dare" }
  | { type: "next_turn" }

type NeverHaveIEverAction =
  | { type: "draw_statement" }
  | { type: "respond"; have: boolean }
  | { type: "reveal" }
  | { type: "next_turn" }

type SimpleMafiaAction =
  | { type: "start" }
  | { type: "night_vote"; targetId: string; voteKey: string }
  | { type: "day_vote"; targetId: string; voteKey: string }

type JeopardyLiteAction =
  | { type: "next_question" }
  | { type: "skip_question" }
  | { type: "replay_quiz" }
  | { type: "submit_answer"; answer: string; questionKey: string }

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
    if (state.phase !== "waiting") {
      return {
        error:
          "Ready changes are only available before the countdown." as const,
      }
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

  if (action.type === "record_taps" || action.type === "tap") {
    if (state.phase !== "live") {
      return { error: "Race is not live." as const }
    }
    if (action.type === "record_taps" && action.round !== state.liveStartAt) {
      return { error: "Those taps belong to a previous round." as const }
    }
    const score = state.scores[userId] ?? 0
    state.scores[userId] =
      action.type === "record_taps" ? Math.max(score, action.total) : score + 1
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
    if (state.phase !== "waiting") {
      return {
        error:
          "Ready changes are only available before the countdown." as const,
      }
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
      state.wordsPerMinute = {}
      state.prompt = pickOne(TYPING_PROMPTS)
    }
  }

  if (action.type === "submit_text") {
    if (
      state.phase !== "live" ||
      !state.liveStartAt ||
      action.round !== state.liveStartAt
    ) {
      return { error: "Race is not live." as const }
    }

    const text = action.text.toLowerCase()
    const prompt = state.prompt.toLowerCase()
    let matching = 0
    while (
      matching < text.length &&
      matching < prompt.length &&
      text[matching] === prompt[matching]
    ) {
      matching++
    }

    state.progress[userId] = Math.min(
      text === prompt ? 100 : 99,
      Math.floor((matching / prompt.length) * 100)
    )
    if (text === prompt) {
      const finishedAt = now()
      state.finishedAt[userId] = finishedAt
      const minutes = Math.max(100, finishedAt - state.liveStartAt) / 60_000
      state.wordsPerMinute[userId] = Math.round(prompt.length / 5 / minutes)
      state.winnerId = userId
      state.phase = "finished"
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
    state.wordsPerMinute = {}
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
    if (state.phase !== "waiting") {
      return {
        error: "Ready changes are only available before the round." as const,
      }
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
      state.reactionMs = Object.fromEntries(ids.map((id) => [id, null]))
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
    if (state.reactionMs[userId] != null) {
      return { error: "Reaction already submitted." as const }
    }

    state.attempts[userId] = (state.attempts[userId] ?? 0) + 1
    state.reactionMs[userId] = now() - state.liveAt

    if (room.players.every((player) => state.reactionMs[player.id] != null)) {
      finishReaction(room, state)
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
    state.reactionMs = Object.fromEntries(ids.map((id) => [id, null]))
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
  if (state.words.length >= 500)
    return {
      error:
        "This story has reached 500 words. Open a new room to start another." as const,
    }
  state.words.push(word)
  state.turnPlayerId = rotateTurn(room, userId)
  return { ok: true as const }
}

function applyTruthOrDare(room: Room, userId: string, action: GameAction) {
  const state = room.state as TruthOrDareState
  if (room.players.length < 2)
    return { error: "Invite another player to begin." as const }
  if (!state.turnPlayerId) {
    state.turnPlayerId = room.players[0]?.id ?? null
  }

  if (action.type === "choose") {
    if (state.turnPlayerId !== userId) {
      return { error: "Wait for your turn." as const }
    }
    if (state.currentPrompt)
      return { error: "There is already a prompt for this turn." as const }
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
    if (!state.currentPrompt)
      return { error: "Pick Truth or Dare first." as const }
    state.turnPlayerId = rotateTurn(room, userId)
    state.currentType = null
    state.currentPrompt = null
    return { ok: true as const }
  }

  return { error: "Unsupported action." as const }
}

function applyNeverHaveIEver(room: Room, userId: string, action: GameAction) {
  const state = room.state as NeverHaveIEverState
  if (room.players.length < 2)
    return { error: "Invite another player to begin." as const }

  if (action.type === "respond") {
    if (!state.currentStatement || state.revealed)
      return { error: "Responses are closed." as const }
    if (Object.hasOwn(state.responses, userId))
      return { error: "You already responded." as const }
    state.responses[userId] = action.have
    state.revealed = room.players.every((player) =>
      Object.hasOwn(state.responses, player.id)
    )
    return { ok: true as const }
  }

  if (state.turnPlayerId !== userId)
    return { error: "Wait for your turn." as const }

  if (action.type === "draw_statement") {
    if (state.currentStatement)
      return { error: "There is already a statement for this turn." as const }
    state.phase = "playing"
    state.currentStatement = pickOne(NHIE_STATEMENTS)
    return { ok: true as const }
  }

  if (action.type === "reveal" && state.currentStatement) {
    state.revealed = true
    return { ok: true as const }
  }

  if (action.type === "next_turn" && state.revealed) {
    state.turnPlayerId = rotateTurn(room, userId)
    state.currentStatement = null
    state.responses = {}
    state.revealed = false
    return { ok: true as const }
  }

  return {
    error: "Draw and reveal a statement before passing the turn." as const,
  }
}

function finishMafiaIfDecided(room: Room, state: SimpleMafiaState) {
  const living = room.players.filter((player) => state.alive[player.id])
  const mafia = living.filter(
    (player) => state.roles[player.id] === "mafia"
  ).length
  if (mafia === 0) {
    state.winner = "villagers"
  } else if (mafia >= living.length - mafia) {
    state.winner = "mafia"
  }
  if (state.winner) state.phase = "finished"
  return Boolean(state.winner)
}

function mafiaVoteKey(state: SimpleMafiaState) {
  return `${state.startedAt}:${state.round}:${state.phase}`
}

function applySimpleMafia(room: Room, userId: string, action: GameAction) {
  const state = room.state as SimpleMafiaState
  if (action.type === "start") {
    if (room.players[0]?.id !== userId)
      return { error: "Only the host can start the game." as const }
    if (isMafiaInProgress(room))
      return { error: "A round is already in progress." as const }
    if (room.players.length < 3)
      return { error: "Need at least 3 players to start." as const }

    // Three players need a day vote before the first night elimination can
    // put Mafia at parity with the village.
    state.phase = room.players.length === 3 ? "day" : "night"
    state.startedAt = now()
    state.round = 1
    state.dayVotes = {}
    state.winner = null
    const ids = room.players.map((player) => player.id)
    const mafiaId = ids[randomInt(ids.length)]
    state.roles = Object.fromEntries(
      ids.map((id) => [id, id === mafiaId ? "mafia" : "villager"])
    )
    state.alive = Object.fromEntries(ids.map((id) => [id, true]))
    return { ok: true as const }
  }

  if (action.type !== "night_vote" && action.type !== "day_vote") {
    return { error: "Unsupported vote." as const }
  }
  const phase = action.type === "night_vote" ? "night" : "day"
  if (state.phase !== phase || action.voteKey !== mafiaVoteKey(state))
    return { error: "That vote is no longer open." as const }
  if (!state.alive[userId])
    return { error: "Eliminated players cannot vote." as const }
  if (phase === "night" && state.roles[userId] !== "mafia")
    return { error: "Wait for the day vote." as const }
  if (userId === action.targetId || !state.alive[action.targetId])
    return { error: "Select another living player." as const }

  if (phase === "night") {
    state.alive[action.targetId] = false
    if (!finishMafiaIfDecided(room, state)) {
      state.phase = "day"
      state.dayVotes = {}
    }
    return { ok: true as const }
  }

  if (state.dayVotes[userId]) return { error: "You already voted." as const }
  state.dayVotes[userId] = action.targetId
  const livingIds = room.players
    .map((player) => player.id)
    .filter((id) => state.alive[id])
  if (livingIds.every((id) => state.dayVotes[id])) {
    const tally: Record<string, number> = {}
    for (const target of Object.values(state.dayVotes))
      tally[target] = (tally[target] ?? 0) + 1
    const eliminated = highestScore(livingIds, (id) => tally[id] ?? 0)
    if (eliminated) state.alive[eliminated] = false
    if (!finishMafiaIfDecided(room, state)) {
      state.phase = "night"
      state.round += 1
    }
  }
  return { ok: true as const }
}

function closeQuestion(
  state: JeopardyLiteState,
  question: (typeof JEOPARDY_QUESTIONS)[number],
  playerId: string | null
) {
  const points = playerId ? question.value : 0
  if (playerId) state.scores[playerId] = (state.scores[playerId] ?? 0) + points
  state.lastResult = { answer: question.answer, points, playerId }
  state.answered[question.id] = true
  state.currentQuestionId = null
  state.questionKey = null
  state.phase = JEOPARDY_QUESTIONS.every((item) => state.answered[item.id])
    ? "finished"
    : "playing"
}

function applyJeopardyLite(room: Room, userId: string, action: GameAction) {
  const state = room.state as JeopardyLiteState
  const isHost = room.players[0]?.id === userId
  const question = JEOPARDY_QUESTIONS.find(
    (item) => item.id === state.currentQuestionId
  )

  if (action.type === "replay_quiz") {
    if (!isHost || state.phase !== "finished")
      return { error: "The host can replay once the quiz ends." as const }
    room.state = initialState(room.gameId)
    initializeForGame(room)
    return { ok: true as const }
  }

  if (action.type === "next_question") {
    if (!isHost) return { error: "The host opens the next clue." as const }
    if (question) return { error: "Finish this clue first." as const }
    const next = JEOPARDY_QUESTIONS.find((item) => !state.answered[item.id])
    if (!next) return { error: "This quiz is complete." as const }
    state.phase = "playing"
    state.currentQuestionId = next.id
    state.questionKey = randomUUID()
    state.attempted = {}
    state.lastResult = null
    return { ok: true as const }
  }

  if (action.type === "skip_question" && isHost && question) {
    closeQuestion(state, question, null)
    return { ok: true as const }
  }

  if (action.type === "submit_answer") {
    if (!question || action.questionKey !== state.questionKey)
      return { error: "That clue is no longer open." as const }
    if (state.attempted[userId])
      return { error: "You already answered this clue." as const }

    state.attempted[userId] = true
    const guess = action.answer
      .trim()
      .toLowerCase()
      .replace(/\s+/g, " ")
      .replace(/^what is |^who is /, "")
      .replace(/[?.!]+$/, "")
      .trim()
    if (guess === question.answer) {
      closeQuestion(state, question, userId)
    } else if (room.players.every((player) => state.attempted[player.id])) {
      closeQuestion(state, question, null)
    }
    return { ok: true as const }
  }

  return { error: "Action is not available for this clue." as const }
}

function parseAction(gameId: GameId, payload: unknown): GameAction | null {
  if (!payload || typeof payload !== "object" || Array.isArray(payload))
    return null
  const value = payload as Record<string, unknown>

  switch (value.type) {
    case "move":
      return gameId === "tic-tac-toe" &&
        typeof value.cell === "number" &&
        Number.isInteger(value.cell)
        ? { type: "move", cell: value.cell }
        : null
    case "rematch":
      return gameId === "tic-tac-toe" ? { type: "rematch" } : null
    case "toggle_ready":
    case "reset":
      return gameId === "speed-tap" ||
        gameId === "typing-race" ||
        gameId === "reaction-speed-tap"
        ? { type: value.type }
        : null
    case "tap":
      return gameId === "speed-tap" || gameId === "reaction-speed-tap"
        ? { type: "tap" }
        : null
    case "record_taps":
      return gameId === "speed-tap" &&
        typeof value.total === "number" &&
        Number.isInteger(value.total) &&
        value.total > 0 &&
        value.total <= 1000 &&
        typeof value.round === "number" &&
        Number.isSafeInteger(value.round)
        ? { type: "record_taps", round: value.round, total: value.total }
        : null
    case "submit_text":
      return gameId === "typing-race" &&
        typeof value.text === "string" &&
        value.text.length <= 150 &&
        typeof value.round === "number" &&
        Number.isSafeInteger(value.round)
        ? { type: "submit_text", text: value.text, round: value.round }
        : null
    case "add_word":
      return gameId === "one-word-story" &&
        typeof value.word === "string" &&
        value.word.length <= 80
        ? { type: "add_word", word: value.word }
        : null
    case "choose":
      return gameId === "truth-or-dare" &&
        (value.choice === "truth" || value.choice === "dare")
        ? { type: "choose", choice: value.choice }
        : null
    case "next_turn":
      return gameId === "truth-or-dare" || gameId === "never-have-i-ever"
        ? { type: "next_turn" }
        : null
    case "respond":
      return gameId === "never-have-i-ever" && typeof value.have === "boolean"
        ? { type: "respond", have: value.have }
        : null
    case "reveal":
      return gameId === "never-have-i-ever" ? { type: "reveal" } : null
    case "draw_statement":
      return gameId === "never-have-i-ever" ? { type: "draw_statement" } : null
    case "start":
      return gameId === "simple-mafia" ? { type: "start" } : null
    case "night_vote":
    case "day_vote":
      return gameId === "simple-mafia" &&
        typeof value.targetId === "string" &&
        value.targetId.length <= 128 &&
        typeof value.voteKey === "string" &&
        value.voteKey.length <= 50
        ? { type: value.type, targetId: value.targetId, voteKey: value.voteKey }
        : null
    case "next_question":
    case "skip_question":
    case "replay_quiz":
      return gameId === "jeopardy-lite" ? { type: value.type } : null
    case "submit_answer":
      return gameId === "jeopardy-lite" &&
        typeof value.answer === "string" &&
        value.answer.trim() &&
        value.answer.length <= 200 &&
        typeof value.questionKey === "string" &&
        value.questionKey.length <= 50
        ? {
            type: "submit_answer",
            answer: value.answer,
            questionKey: value.questionKey,
          }
        : null
    default:
      return null
  }
}

export function applyAction(
  rooms: Map<string, Room>,
  gameId: GameId,
  roomCode: string,
  userId: string,
  payload: unknown
): RoomResult {
  const action = parseAction(gameId, payload)
  if (!action) return { error: "Invalid action for this game." as const }

  const room = getRoom(rooms, gameId, roomCode)
  if (!room) return { error: "Room not found." as const }

  if (!touchPlayer(room, userId)) {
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

function safeState(room: Room, userId: string) {
  if (room.gameId === "reaction-speed-tap" && room.state.phase === "armed") {
    return { ...room.state, liveAt: null }
  }
  if (room.gameId === "never-have-i-ever") {
    const { turnPlayerId, currentStatement, responses, revealed } =
      room.state as NeverHaveIEverState
    const votes = room.players.filter((player) =>
      Object.hasOwn(responses, player.id)
    )
    return {
      turnPlayerId,
      currentStatement,
      revealed,
      ownResponse: responses[userId] ?? null,
      responseCount: votes.length,
      haveCount: revealed
        ? votes.filter((player) => responses[player.id]).length
        : null,
    }
  }
  if (room.gameId === "jeopardy-lite") {
    const {
      phase,
      currentQuestionId,
      questionKey,
      attempted,
      lastResult,
      scores,
      answered,
    } = room.state as JeopardyLiteState
    const question = JEOPARDY_QUESTIONS.find(
      (item) => item.id === currentQuestionId
    )
    return {
      phase,
      questionKey,
      lastResult,
      scores,
      clue: question ? { text: question.clue, points: question.value } : null,
      hasAttempted: Boolean(attempted[userId]),
      remaining: JEOPARDY_QUESTIONS.filter((item) => !answered[item.id]).length,
    }
  }
  if (room.gameId !== "simple-mafia") return room.state

  const { phase, round, alive, winner, roles, dayVotes } =
    room.state as SimpleMafiaState
  return {
    phase,
    round,
    alive,
    winner,
    ownRole: roles[userId] ?? null,
    hasVoted: phase === "day" && Boolean(dayVotes[userId]),
    voteKey: mafiaVoteKey(room.state as SimpleMafiaState),
    ...(phase === "finished" ? { revealedRoles: roles } : {}),
  }
}

export function snapshot(room: Room, userId: string) {
  return {
    code: room.code,
    gameId: room.gameId,
    playerCount: room.players.length,
    maxPlayers: maxPlayersFor(room.gameId),
    hostId: room.players[0]?.id,
    selfId: userId,
    players: room.players.map((player) => ({
      id: player.id,
      name: player.name,
    })),
    playerNames: playerNames(room),
    updatedAt: room.updatedAt,
    state: safeState(room, userId),
  }
}

export function isSupportedGameId(value: unknown): value is GameId {
  return (
    typeof value === "string" && roomGames.some((game) => game.id === value)
  )
}

export const multiplayerGameCatalog = roomGames.map((game) => ({
  id: game.id,
  name: game.name,
  mode: game.category,
  players: isRoundGame(game.id)
    ? "2"
    : game.id === "simple-mafia"
      ? "3-8"
      : "2-8",
  tagline: game.tagline,
  route: game.route,
}))
