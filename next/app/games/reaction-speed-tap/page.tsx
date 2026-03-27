"use client"

export const dynamic = "force-dynamic"

import { Suspense } from "react"

import { MultiplayerRoomClient } from "@/components/games/MultiplayerRoomClient"

export default function ReactionSpeedTapPage() {
  return (
    <Suspense fallback={null}>
      <MultiplayerRoomClient
        gameId="reaction-speed-tap"
        gamePath="/games/reaction-speed-tap"
        title="Reaction Speed Tap"
        subtitle="Wait for LIVE and react faster than your opponent"
      />
    </Suspense>
  )
}
