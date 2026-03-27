export type GameId = "tic-tac-toe" | "speed-tap"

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

type GameState = TicTacToeState | SpeedTapState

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

function key(gameId: GameId, roomCode: string) {
  return `${gameId}:${roomCode.toUpperCase()}`
}

function randomCode() {
  return Math.random().toString(36).slice(2, 8).toUpperCase()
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

  if (gameId === "tic-tac-toe") {
    ensureTicTacToeSymbols(room)
  } else {
    ensureSpeedTapScores(room)
  }

  rooms.set(key(gameId, code), room)
  return room
}

export function getRoom(gameId: GameId, roomCode: string) {
  prune()
  const room = rooms.get(key(gameId, roomCode))
  if (!room) return null

  if (gameId === "speed-tap") {
    autoProgressSpeedTap(room)
  }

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

  const existing = room.players.find((player) => player.id === userId)
  if (!existing && room.players.length >= MAX_PLAYERS) {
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

  if (gameId === "tic-tac-toe") {
    ensureTicTacToeSymbols(room)
  } else {
    ensureSpeedTapScores(room)
  }

  room.updatedAt = now()
  return { room }
}

export function quickMatch(gameId: GameId, userId: string, userName: string) {
  prune()
  const available = [...rooms.values()].find(
    (room) => room.gameId === gameId && room.players.length < MAX_PLAYERS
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

export function applyAction(
  gameId: GameId,
  roomCode: string,
  userId: string,
  action: TicTacToeAction | SpeedTapAction
) {
  const room = getRoom(gameId, roomCode)
  if (!room) return { error: "Room not found." as const }

  touchPlayer(room, userId)
  const isPlayer = room.players.some((player) => player.id === userId)
  if (!isPlayer) {
    return { error: "Join the room first." as const }
  }

  if (gameId === "tic-tac-toe") {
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
        playerIds.length === 2 &&
        playerIds.every((id) => state.rematchVotes[id])

      if (allReady) {
        state.board = Array(9).fill(null)
        state.turn = "X"
        state.winner = null
        state.phase = "playing"
        state.rematchVotes = {}
      }
    }
  }

  if (gameId === "speed-tap") {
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
  }

  room.updatedAt = now()
  return { room }
}

export function snapshot(room: Room) {
  return {
    code: room.code,
    gameId: room.gameId,
    playerCount: room.players.length,
    players: room.players.map((player) => ({
      id: player.id,
      name: player.name,
    })),
    updatedAt: room.updatedAt,
    state: room.state,
  }
}
