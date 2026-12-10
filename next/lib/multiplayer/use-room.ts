"use client"

import { useEffect, useRef, useState } from "react"

import {
  callRoomApi,
  ensureDemoUser,
  type DemoGameId,
  type DemoRoomSnapshot,
} from "./client"

type Connection = {
  user: ReturnType<typeof ensureDemoUser> | null
  room: DemoRoomSnapshot | null
  error: string
  retryable?: boolean
}

export function useRoom(gameId: DemoGameId, roomCode: string) {
  const [connection, setConnection] = useState<Connection>({
    user: null,
    room: null,
    error: "",
  })
  const [actionError, setActionError] = useState("")
  const [busy, setBusy] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const actionInFlight = useRef(false)
  const revision = useRef(0)

  useEffect(() => {
    if (!roomCode) return

    const controller = new AbortController()
    let timer: ReturnType<typeof setTimeout>
    let joined = false
    let user: ReturnType<typeof ensureDemoUser>

    async function sync() {
      const currentRevision = revision.current
      const result = await callRoomApi(
        {
          action: joined ? "state" : "join",
          gameId,
          roomCode,
          userId: user.id,
          userName: user.name,
        },
        controller.signal
      )

      if (controller.signal.aborted) return

      if (joined && result.needsJoin) {
        joined = false
        timer = setTimeout(sync, 200)
        return
      }

      if (result.room) {
        joined = true
        if (revision.current === currentRevision) {
          setConnection({ user, room: result.room, error: "" })
        }
      } else {
        setConnection((prev) => ({
          user,
          room: result.retryable ? prev.room : null,
          error: result.error ?? "Unable to open the room.",
          retryable: result.retryable,
        }))
        if (!result.retryable) return
      }

      const state = result.room?.state as { phase?: string } | undefined
      const delay =
        gameId === "reaction-speed-tap" && state?.phase === "armed" ? 100 : 350
      timer = setTimeout(sync, result.retryable ? 1500 : delay)
    }

    void Promise.resolve().then(() => {
      if (controller.signal.aborted) return
      user = ensureDemoUser()
      return sync()
    })

    return () => {
      controller.abort()
      clearTimeout(timer)
    }
  }, [gameId, roomCode, attempt])

  async function submitGameAction(payload: unknown) {
    if (
      actionInFlight.current ||
      !connection.user ||
      !connection.room ||
      connection.error
    )
      return false

    actionInFlight.current = true
    revision.current++
    setBusy(true)
    setActionError("")

    try {
      const result = await callRoomApi({
        action: "game_action",
        gameId,
        roomCode,
        userId: connection.user.id,
        payload,
      })

      revision.current++
      if (!result.room) {
        setActionError(result.error ?? "Unable to send the action.")
        return false
      }

      setConnection((prev) => ({ ...prev, room: result.room!, error: "" }))
      return true
    } finally {
      actionInFlight.current = false
      setBusy(false)
    }
  }

  function retry() {
    setConnection({ user: null, room: null, error: "" })
    setActionError("")
    setAttempt((value) => value + 1)
  }

  return {
    ...connection,
    user:
      connection.user && connection.room
        ? { id: connection.room.selfId, name: connection.user.name }
        : null,
    actionError,
    loading: Boolean(roomCode && !connection.room && !connection.error),
    busy: busy || Boolean(connection.error),
    retry: connection.error && connection.retryable ? retry : undefined,
    submitGameAction,
  }
}

export function useGameClock() {
  const [clock, setClock] = useState<number | null>(null)

  useEffect(() => {
    const timer = setInterval(() => setClock(Date.now()), 100)
    return () => clearInterval(timer)
  }, [])

  return clock
}
