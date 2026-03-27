import { NextResponse } from "next/server"

import {
  applyAction,
  createRoom,
  getRoom,
  joinRoom,
  quickMatch,
  snapshot,
  type GameId,
} from "@/lib/multiplayer/store"

type ActionType = "create" | "join" | "quick_match" | "state" | "game_action"

type RequestBody = {
  action?: ActionType
  gameId?: GameId
  roomCode?: string
  userId?: string
  userName?: string
  payload?: unknown
}

function isGameId(value: string | undefined): value is GameId {
  return value === "tic-tac-toe" || value === "speed-tap"
}

function normalizeId(value: string | undefined) {
  if (!value || value.trim().length === 0) {
    return null
  }
  return value.trim()
}

export async function POST(request: Request) {
  const body = (await request.json()) as RequestBody
  const action = body.action

  if (!action) {
    return NextResponse.json({ error: "Action is required." }, { status: 400 })
  }

  if (!isGameId(body.gameId)) {
    return NextResponse.json(
      { error: "Valid gameId is required." },
      { status: 400 }
    )
  }

  const gameId = body.gameId
  const userId = normalizeId(body.userId)
  const userName = normalizeId(body.userName) || "Guest"

  if (action !== "state" && !userId) {
    return NextResponse.json({ error: "userId is required." }, { status: 400 })
  }

  if (action === "create") {
    const room = createRoom(gameId, userId!, userName)
    return NextResponse.json({ room: snapshot(room) })
  }

  if (action === "quick_match") {
    const room = quickMatch(gameId, userId!, userName)
    if (!room) {
      return NextResponse.json(
        { error: "Unable to allocate room." },
        { status: 500 }
      )
    }
    return NextResponse.json({ room: snapshot(room) })
  }

  const roomCode = normalizeId(body.roomCode)
  if (!roomCode) {
    return NextResponse.json(
      { error: "roomCode is required." },
      { status: 400 }
    )
  }

  if (action === "state") {
    const existingRoom = getRoom(gameId, roomCode)
    if (!existingRoom) {
      return NextResponse.json({ error: "Room not found." }, { status: 404 })
    }
    return NextResponse.json({ room: snapshot(existingRoom) })
  }

  if (action === "join") {
    const result = joinRoom(gameId, roomCode, userId!, userName)
    if ("error" in result) {
      return NextResponse.json({ error: result.error }, { status: 400 })
    }
    return NextResponse.json({ room: snapshot(result.room) })
  }

  if (action === "game_action") {
    const result = applyAction(gameId, roomCode, userId!, body.payload as never)
    if ("error" in result) {
      return NextResponse.json({ error: result.error }, { status: 400 })
    }
    return NextResponse.json({ room: snapshot(result.room) })
  }

  return NextResponse.json({ error: "Unsupported action." }, { status: 400 })
}
