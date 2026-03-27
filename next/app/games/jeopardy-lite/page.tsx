"use client"

export const dynamic = "force-dynamic"

import { Suspense } from "react"

import { MultiplayerRoomClient } from "@/components/games/MultiplayerRoomClient"

export default function JeopardyLitePage() {
  return (
    <Suspense fallback={null}>
      <MultiplayerRoomClient
        gameId="jeopardy-lite"
        gamePath="/games/jeopardy-lite"
        title="Jeopardy Lite"
        subtitle="Fast multiplayer trivia rounds with room scoring"
      />
    </Suspense>
  )
}
