"use client"

import { useRouter } from "next/navigation"
import { useId, useRef, useState, useTransition } from "react"

import {
  callRoomApi,
  ensureDemoUser,
  type DemoGameId,
} from "@/lib/multiplayer/client"

type LaunchAction = "create" | "join" | "quick_match"

export function useRoomLaunch() {
  const router = useRouter()
  const inFlight = useRef(false)
  const [active, setActive] = useState<{
    gameId: DemoGameId
    action: LaunchAction
  } | null>(null)
  const [failure, setFailure] = useState<{
    gameId: DemoGameId
    message: string
  } | null>(null)
  const [navigating, startNavigation] = useTransition()

  async function launch(
    gameId: DemoGameId,
    action: LaunchAction,
    roomCode?: string
  ) {
    if (inFlight.current || navigating) return
    setFailure(null)

    if (action === "join" && !/^[A-Z0-9]{6}$/.test(roomCode ?? "")) {
      setFailure({ gameId, message: "Enter the six-character room code." })
      return
    }

    inFlight.current = true
    setActive({ gameId, action })
    const user = ensureDemoUser()

    try {
      const response = await callRoomApi({
        action,
        gameId,
        roomCode,
        userId: user.id,
        userName: user.name,
      })

      if (!response.room) {
        setFailure({
          gameId,
          message: response.error ?? "Unable to open the room.",
        })
        return
      }

      const code = response.room.code
      startNavigation(() => router.push(`/games/${gameId}?room=${code}`))
    } finally {
      inFlight.current = false
      setActive(null)
    }
  }

  return { launch, active, failure, navigating }
}

export function RoomLaunchControls({
  gameId,
  gameName,
  launcher,
}: {
  gameId: DemoGameId
  gameName: string
  launcher: ReturnType<typeof useRoomLaunch>
}) {
  const errorId = useId()
  const [code, setCode] = useState("")
  const { active, failure, navigating, launch } = launcher
  const action = active?.gameId === gameId ? active.action : null
  const error = failure?.gameId === gameId ? failure.message : null
  const disabled = Boolean(active || navigating)

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => launch(gameId, "quick_match")}
          disabled={disabled}
          className="glass-surface glass-action min-h-11 px-4 py-2 font-mono text-xs tracking-[0.14em] uppercase disabled:opacity-60"
        >
          {action === "quick_match" ? "Matching…" : "Quick Match"}
        </button>
        <button
          type="button"
          onClick={() => launch(gameId, "create")}
          disabled={disabled}
          className="glass-surface min-h-11 px-4 py-2 font-mono text-xs tracking-[0.14em] uppercase disabled:opacity-60"
        >
          {action === "create" ? "Creating…" : "Create Private Room"}
        </button>
      </div>
      <form
        onSubmit={(event) => {
          event.preventDefault()
          void launch(gameId, "join", code.trim().toUpperCase())
        }}
        className="flex gap-2"
      >
        <input
          value={code}
          onChange={(event) => setCode(event.target.value.toUpperCase())}
          aria-label={`${gameName} room code`}
          aria-describedby={error ? errorId : undefined}
          placeholder="ROOM CODE"
          autoCapitalize="characters"
          autoComplete="off"
          spellCheck={false}
          className="glass-surface w-0 min-w-0 flex-1 px-3 py-2 font-mono text-base tracking-[0.16em] uppercase"
        />
        <button
          type="submit"
          disabled={disabled}
          className="glass-surface min-h-11 px-4 py-2 font-mono text-xs tracking-[0.14em] uppercase disabled:opacity-60"
        >
          {action === "join" ? "Joining…" : "Join"}
        </button>
      </form>
      {error && (
        <p id={errorId} role="alert" className="glass-error font-mono text-xs">
          {error}
        </p>
      )}
    </div>
  )
}

export function RoomEntry({
  gameId,
  gameName,
}: {
  gameId: DemoGameId
  gameName: string
}) {
  const launcher = useRoomLaunch()
  return (
    <RoomLaunchControls
      gameId={gameId}
      gameName={gameName}
      launcher={launcher}
    />
  )
}
