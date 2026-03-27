"use client"

export const dynamic = "force-dynamic"

import { Suspense } from "react"

import { MultiplayerRoomClient } from "@/components/games/MultiplayerRoomClient"

export default function NeverHaveIEverPage() {
  return (
    <Suspense fallback={null}>
      <MultiplayerRoomClient
        gameId="never-have-i-ever"
        gamePath="/games/never-have-i-ever"
        title="Never Have I Ever"
        subtitle="Draw statements and rotate turns in your room"
      />
    </Suspense>
  )
}
