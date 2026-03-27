import { NextResponse } from "next/server"

export async function GET() {
  return NextResponse.json({
    games: [
      {
        id: "tic-tac-toe",
        name: "Tic-Tac-Toe Arena",
        mode: "Turn-based",
        players: 2,
        route: "/games/tic-tac-toe",
      },
      {
        id: "speed-tap",
        name: "Speed Tap Duel",
        mode: "Real-time",
        players: 2,
        route: "/games/speed-tap",
      },
    ],
  })
}
