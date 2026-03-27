import { NextResponse } from "next/server"

import { gaymerPlan } from "@/lib/gaymer-plan"

export async function GET() {
  return NextResponse.json({
    count: gaymerPlan.games.length,
    games: gaymerPlan.games,
  })
}
