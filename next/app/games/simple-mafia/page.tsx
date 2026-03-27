"use client"

export const dynamic = "force-dynamic"

import { Suspense } from "react"

import { MultiplayerRoomClient } from "@/components/games/MultiplayerRoomClient"

export default function SimpleMafiaPage() {
  return (
    <Suspense fallback={null}>
      <MultiplayerRoomClient
        gameId="simple-mafia"
        gamePath="/games/simple-mafia"
        title="Simple Mafia"
        subtitle="Quick social deduction rounds in private or random rooms"
      />
    </Suspense>
  )
}
