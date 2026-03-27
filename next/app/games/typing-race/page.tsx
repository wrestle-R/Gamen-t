"use client"

export const dynamic = "force-dynamic"

import { Suspense } from "react"

import { MultiplayerRoomClient } from "@/components/games/MultiplayerRoomClient"

export default function TypingRacePage() {
  return (
    <Suspense fallback={null}>
      <MultiplayerRoomClient
        gameId="typing-race"
        gamePath="/games/typing-race"
        title="Typing Race"
        subtitle="Ready up and race to complete the typing prompt"
      />
    </Suspense>
  )
}
