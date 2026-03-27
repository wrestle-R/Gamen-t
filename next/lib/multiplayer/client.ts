export type DemoGameId =
  | "tic-tac-toe"
  | "speed-tap"
  | "truth-or-dare"
  | "never-have-i-ever"
  | "one-word-story"
  | "simple-mafia"
  | "typing-race"
  | "reaction-speed-tap"
  | "jeopardy-lite"

export type DemoRoomSnapshot = {
  code: string
  gameId: DemoGameId
  playerCount: number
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
}

export async function callRoomApi(body: RoomRequest): Promise<RoomResponse> {
  const response = await fetch("/api/multiplayer/room", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  })

  const data = (await response.json()) as RoomResponse
  if (!response.ok) {
    return { error: data.error || "Unknown room API error." }
  }

  return data
}

export function ensureDemoUser() {
  if (typeof window === "undefined") {
    return { id: "server-user", name: "Server" }
  }

  const key = "gaymer-demo-user"
  const existing = window.localStorage.getItem(key)
  if (existing) {
    try {
      const parsed = JSON.parse(existing) as { id: string; name: string }
      if (parsed.id && parsed.name) {
        return parsed
      }
    } catch {
      // ignore and regenerate
    }
  }

  const generated = {
    id: `u_${Math.random().toString(36).slice(2, 10)}`,
    name: `Player-${Math.random().toString(36).slice(2, 6).toUpperCase()}`,
  }
  window.localStorage.setItem(key, JSON.stringify(generated))
  return generated
}
