import { createHash } from "node:crypto"
import { NextResponse } from "next/server"

import {
  applyAction,
  createRoom,
  isSupportedGameId,
  joinRoom,
  pollRoom,
  quickMatch,
  snapshot,
} from "@/lib/multiplayer/store"

function error(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status })
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value && typeof value === "object" && !Array.isArray(value))
}

export async function POST(request: Request) {
  const body: unknown = await request.json().catch(() => null)
  if (!isRecord(body)) return error("Expected a JSON object.")

  const { action, gameId, userId, userName, roomCode, payload } = body
  if (!isSupportedGameId(gameId)) return error("Valid gameId is required.")
  if (typeof userId !== "string" || !userId.trim() || userId.length > 128) {
    return error("A valid guest identity is required.")
  }

  // The browser holds the guest credential. Room snapshots use public IDs so
  // a shared board never lets one player take actions as another.
  const playerId = createHash("sha256").update(userId.trim()).digest("hex")
  const name =
    typeof userName === "string"
      ? userName.trim().slice(0, 36) || "Guest"
      : "Guest"
  const response = (room: Parameters<typeof snapshot>[0]) =>
    NextResponse.json({ room: snapshot(room, playerId) })

  if (action === "create") return response(createRoom(gameId, playerId, name))
  if (action === "quick_match")
    return response(quickMatch(gameId, playerId, name))

  if (action !== "state" && action !== "join" && action !== "game_action") {
    return error("Unsupported room action.")
  }
  const code = typeof roomCode === "string" ? roomCode.trim().toUpperCase() : ""
  if (!/^[A-Z0-9]{6}$/.test(code))
    return error("Enter the six-character room code.")

  const result =
    action === "state"
      ? pollRoom(gameId, code, playerId)
      : action === "join"
        ? joinRoom(gameId, code, playerId, name)
        : applyAction(gameId, code, playerId, payload)

  if (result.room) return response(result.room)
  if (result.error === "Room not found.") return error(result.error, 404)
  if (result.error === "Join the room first.") return error(result.error, 403)
  return error(result.error)
}
