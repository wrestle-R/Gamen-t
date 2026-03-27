import { NextResponse } from "next/server"

import { multiplayerGameCatalog } from "@/lib/multiplayer/store"

export async function GET() {
  return NextResponse.json({
    games: multiplayerGameCatalog,
  })
}
