import { createHash } from "node:crypto"
import { NextResponse } from "next/server"

import { withRoomState } from "@/lib/multiplayer/storage"
import {
  applyAction,
  createRoom,
  isSupportedGameId,
  joinRoom,
  pollRoom,
  quickMatch,
  snapshot,
} from "@/lib/multiplayer/store"

const maxBodyBytes = 4096
const headers = { "Cache-Control": "no-store" }

function error(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status, headers })
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value && typeof value === "object" && !Array.isArray(value))
}

export async function POST(request: Request) {
  if (request.headers.get("sec-fetch-site") === "cross-site")
    return error("Open the game on this server first.", 403)
  if (
    request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !==
    "application/json"
  ) {
    return error("Expected application/json.", 415)
  }

  if (Number(request.headers.get("content-length")) > maxBodyBytes)
    return error("Room request is too large.", 413)
  if (!request.body) return error("Expected a JSON object.")

  const reader = request.body.getReader()
  const decoder = new TextDecoder("utf-8", { fatal: true })
  let size = 0
  let json = ""
  let body: unknown
  try {
    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      size += value.byteLength
      if (size > maxBodyBytes) {
        void reader.cancel().catch(() => {})
        return error("Room request is too large.", 413)
      }
      json += decoder.decode(value, { stream: true })
    }
    body = JSON.parse(json + decoder.decode())
  } catch {
    void reader.cancel().catch(() => {})
    return error("Expected a JSON object.")
  } finally {
    reader.releaseLock()
  }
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
    NextResponse.json({ room: snapshot(room, playerId) }, { headers })

  const opensRoom = action === "create" || action === "quick_match"
  if (
    !opensRoom &&
    action !== "state" &&
    action !== "join" &&
    action !== "game_action"
  ) {
    return error("Unsupported room action.")
  }
  const code = typeof roomCode === "string" ? roomCode.trim().toUpperCase() : ""
  if (!opensRoom && !/^[A-Z0-9]{6}$/.test(code))
    return error("Enter the six-character room code.")

  try {
    return await withRoomState(gameId, (rooms) => {
      if (opensRoom) {
        const room =
          action === "create"
            ? createRoom(rooms, gameId, playerId, name)
            : quickMatch(rooms, gameId, playerId, name)
        return room
          ? response(room)
          : error(
              "Room capacity reached. Join an existing room or try again shortly.",
              429
            )
      }

      const result =
        action === "state"
          ? pollRoom(rooms, gameId, code, playerId)
          : action === "join"
            ? joinRoom(rooms, gameId, code, playerId, name)
            : applyAction(rooms, gameId, code, playerId, payload)

      if (result.room) return response(result.room)
      if (result.error === "Room not found.") return error(result.error, 404)
      if (result.error === "Join the room first.")
        return error(result.error, 403)
      return error(result.error)
    })
  } catch (cause) {
    console.error(
      "Room state unavailable",
      cause instanceof Error ? cause.name : "Unknown error"
    )
    return error("Room connection unavailable. Try again.", 503)
  }
}
