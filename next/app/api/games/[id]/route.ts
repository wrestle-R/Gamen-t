import { NextResponse } from "next/server"

import { findGame } from "@/lib/game-catalog"

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params
  const game = findGame(id)

  if (!game) {
    return NextResponse.json({ error: "Game not found." }, { status: 404 })
  }

  return NextResponse.json({ game })
}
