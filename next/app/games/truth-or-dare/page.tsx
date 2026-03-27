"use client"

export const dynamic = "force-dynamic"

import { Suspense } from "react"

import { MultiplayerRoomClient } from "@/components/games/MultiplayerRoomClient"

export default function TruthOrDarePage() {
  return (
    <Suspense fallback={null}>
      <MultiplayerRoomClient
        gameId="truth-or-dare"
        gamePath="/games/truth-or-dare"
        title="Truth or Dare"
        subtitle="Room-based party prompts with rotating turns"
      />
    </Suspense>
  )
}
