import { NextResponse } from "next/server"

import { gameCatalog } from "@/lib/game-catalog"

export async function GET() {
  return NextResponse.json({
    count: gameCatalog.length,
    games: gameCatalog,
  })
}
