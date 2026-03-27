"use client"

export const dynamic = "force-dynamic"

import { Suspense } from "react"

import { MultiplayerRoomClient } from "@/components/games/MultiplayerRoomClient"

export default function OneWordStoryPage() {
  return (
    <Suspense fallback={null}>
      <MultiplayerRoomClient
        gameId="one-word-story"
        gamePath="/games/one-word-story"
        title="One Word Story"
        subtitle="Build one shared story, one turn and one word at a time"
      />
    </Suspense>
  )
}
