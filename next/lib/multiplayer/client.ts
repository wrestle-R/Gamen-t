import type { RoomGameId } from "@/lib/game-catalog"

export type DemoGameId = RoomGameId

export type DemoRoomSnapshot = {
  code: string
  gameId: DemoGameId
  playerCount: number
  maxPlayers: number
  selfId: string
  hostId: string
  players: Array<{ id: string; name: string }>
  updatedAt: number
  state: unknown
}

type RoomRequest = {
  action: "create" | "join" | "quick_match" | "state" | "game_action"
  gameId: DemoGameId
  roomCode?: string
  userId?: string
  userName?: string
  payload?: unknown
}

type RoomResponse = {
  room?: DemoRoomSnapshot
  error?: string
  retryable?: boolean
  needsJoin?: boolean
}

export async function callRoomApi(
  body: RoomRequest,
  signal?: AbortSignal
): Promise<RoomResponse> {
  try {
    const timeout = AbortSignal.timeout(8000)
    const response = await fetch("/api/multiplayer/room", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
    })
    const data = (await response.json()) as RoomResponse

    if (!response.ok) {
      return {
        error: data.error || "Unable to reach the room.",
        retryable: response.status >= 500,
        needsJoin: response.status === 403,
      }
    }

    return data
  } catch {
    return {
      error: "Couldn’t reach the room. Check your connection and try again.",
      retryable: true,
    }
  }
}

let memoryUser: { id: string; name: string } | undefined

export function ensureDemoUser() {
  if (memoryUser) return memoryUser
  const key = "gaymer-demo-user"

  try {
    const saved = window.localStorage.getItem(key)
    if (saved) {
      const parsed = JSON.parse(saved)
      if (
        typeof parsed?.id === "string" &&
        parsed.id &&
        typeof parsed?.name === "string" &&
        parsed.name
      ) {
        memoryUser = parsed
        return memoryUser!
      }
    }
  } catch {
    // Private browsing can deny storage access.
  }

  const tokens = crypto.getRandomValues(new Uint32Array(4))
  const generated = {
    id: `u_${Array.from(tokens, (value) => value.toString(16).padStart(8, "0")).join("")}`,
    name: `Player-${tokens[0].toString(36).slice(-4).toUpperCase()}`,
  }
  memoryUser = generated

  try {
    window.localStorage.setItem(key, JSON.stringify(generated))
  } catch {
    // Keep the guest identity for this page session.
  }

  return generated
}
