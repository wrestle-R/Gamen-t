import { NextResponse } from "next/server"

export async function GET() {
  return NextResponse.json({
    ok: true,
    transport: "HTTP polling demo",
    supports: ["create_room", "join_room", "quick_match", "private_room_codes"],
  })
}
