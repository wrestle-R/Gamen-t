"use client"

export const dynamic = "force-dynamic"

import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { Suspense, useEffect, useState } from "react"

import {
  callRoomApi,
  ensureDemoUser,
  type DemoRoomSnapshot,
} from "@/lib/multiplayer/client"

type SpeedTapState = {
  phase: "waiting" | "countdown" | "live" | "finished"
  ready: Record<string, boolean>
  scores: Record<string, number>
  countdownStartAt: number | null
  liveStartAt: number | null
  liveEndAt: number | null
  winnerId: string | null
}

function asState(room: DemoRoomSnapshot | null): SpeedTapState | null {
  if (!room) return null
  return room.state as SpeedTapState
}

function msLeft(ts: number | null) {
  if (!ts) return 0
  return Math.max(0, ts - Date.now())
}

function SpeedTapGame() {
  const params = useSearchParams()
  const roomCode = params.get("room")?.toUpperCase() || ""
  const [user, setUser] = useState<{ id: string; name: string } | null>(null)

  const [room, setRoom] = useState<DemoRoomSnapshot | null>(null)
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [clock, setClock] = useState(Date.now())

  useEffect(() => {
    setUser(ensureDemoUser())
  }, [])

  useEffect(() => {
    const timer = window.setInterval(() => setClock(Date.now()), 200)
    return () => window.clearInterval(timer)
  }, [])

  useEffect(() => {
    if (!roomCode) {
      setError("Missing room code.")
      setLoading(false)
      return
    }

    if (!user) {
      return
    }

    let active = true
    const bootstrap = async () => {
      const joined = await callRoomApi({
        action: "join",
        gameId: "speed-tap",
        roomCode,
        userId: user.id,
        userName: user.name,
      })
      if (!active) return
      if (joined.error) {
        setError(joined.error)
        setLoading(false)
        return
      }
      setRoom(joined.room ?? null)
      setLoading(false)
    }

    void bootstrap()

    const poll = window.setInterval(async () => {
      const state = await callRoomApi({
        action: "state",
        gameId: "speed-tap",
        roomCode,
        userId: user.id,
      })

      if (!active) return
      if (!state.error && state.room) {
        setRoom(state.room)
      }
    }, 250)

    return () => {
      active = false
      window.clearInterval(poll)
    }
  }, [roomCode, user])

  const game = asState(room)
  const players = room?.players ?? []
  const opponent = players.find((player) =>
    user ? player.id !== user.id : false
  )
  const myScore = user ? (game?.scores[user.id] ?? 0) : 0
  const opponentScore = opponent ? (game?.scores[opponent.id] ?? 0) : 0
  const countdownLeft = Math.ceil(msLeft(game?.liveStartAt ?? null) / 1000)
  const raceLeft = Math.ceil(msLeft(game?.liveEndAt ?? null) / 1000)
  void clock

  const submitGameAction = async (payload: unknown) => {
    if (!roomCode || busy || !user) return
    setBusy(true)
    const result = await callRoomApi({
      action: "game_action",
      gameId: "speed-tap",
      roomCode,
      userId: user.id,
      payload,
    })

    if (result.error) {
      setError(result.error)
    }
    if (result.room) {
      setRoom(result.room)
    }
    setBusy(false)
  }

  const copyInvite = async () => {
    const url = `${window.location.origin}/games/speed-tap?room=${roomCode}`
    await navigator.clipboard.writeText(url)
  }

  return (
    <div className="relative flex min-h-svh flex-col overflow-hidden bg-background">
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-20 left-[-5%] h-96 w-96 rounded-full bg-primary/30" />
        <div className="absolute top-40 right-[-10%] h-[30rem] w-[30rem] rounded-full bg-accent/20" />
        <div className="absolute bottom-0 left-1/3 h-64 w-64 rounded-full bg-rose-500/20" />
      </div>

      <header className="relative z-10 mx-4 mt-2 lg:mx-8">
        <nav className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between px-4 md:px-8">
          <Link
            href="/games"
            className="glass-heading font-mono text-lg font-bold tracking-[0.08em]"
          >
            Back to Games
          </Link>
          <p className="glass-surface glass-body px-3 py-1 font-mono text-[10px] tracking-[0.18em] uppercase">
            Room {roomCode || "----"}
          </p>
        </nav>
      </header>

      <main className="relative z-10 mx-auto flex w-full max-w-5xl flex-1 flex-col gap-4 px-4 py-6 md:px-8 md:py-8">
        <section className="glass-base spectacle-grid space-y-3 p-6 md:p-8">
          <h1 className="glass-heading font-serif text-4xl leading-none md:text-6xl">
            Speed Tap Duel
          </h1>
          <p className="glass-body font-mono text-xs tracking-[0.14em] uppercase">
            Ready up with your friend or random match and tap fastest
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={copyInvite}
              className="glass-surface border border-rose-300/35 bg-rose-500/20 px-4 py-2 font-mono text-xs tracking-[0.14em] text-rose-100 uppercase"
            >
              Copy Invite Link
            </button>
            <p className="glass-body font-mono text-xs">
              You are {user?.name ?? "..."}
            </p>
          </div>
          {loading ? (
            <p className="glass-body font-mono text-xs">Joining room...</p>
          ) : null}
          {error ? (
            <p className="font-mono text-xs text-destructive">{error}</p>
          ) : null}
        </section>

        <section className="grid gap-4 md:grid-cols-[2fr_1fr]">
          <article className="glass-base spectacle-grid flex items-center justify-center p-8 md:p-10">
            <div className="w-full max-w-md space-y-4 text-center">
              <p className="glass-body font-mono text-xs tracking-[0.16em] uppercase">
                {game?.phase === "waiting" && "Waiting for both players"}
                {game?.phase === "countdown" && `Starting in ${countdownLeft}s`}
                {game?.phase === "live" && `Time left ${raceLeft}s`}
                {game?.phase === "finished" && "Race complete"}
              </p>

              <p className="glass-heading font-serif text-6xl">{myScore}</p>

              <button
                type="button"
                onClick={() => submitGameAction({ type: "tap" })}
                disabled={!game || game.phase !== "live" || busy}
                className="glass-surface w-full border border-rose-300/40 bg-rose-500/20 py-8 font-serif text-3xl tracking-[0.08em] text-rose-100 uppercase disabled:opacity-50"
              >
                Tap
              </button>
            </div>
          </article>

          <article className="glass-base spectacle-grid space-y-3 p-5">
            <p className="glass-body font-mono text-[10px] tracking-[0.16em] uppercase">
              Race Panel
            </p>
            <p className="glass-heading font-serif text-3xl">
              {game?.phase === "finished" &&
                (game.winnerId
                  ? game.winnerId === user?.id
                    ? "You Win"
                    : "You Lose"
                  : "Draw")}
              {game?.phase !== "finished" && "In Progress"}
            </p>
            <p className="glass-body font-mono text-xs">
              Players: {players.length}/2
            </p>
            <p className="glass-body font-mono text-xs">
              Opponent: {opponent?.name ?? "Waiting..."}
            </p>
            <p className="glass-body font-mono text-xs">
              Score: {myScore} - {opponentScore}
            </p>

            <button
              type="button"
              onClick={() => submitGameAction({ type: "toggle_ready" })}
              disabled={!game || game.phase === "live" || busy}
              className="glass-surface px-4 py-2 font-mono text-xs tracking-[0.14em] uppercase disabled:opacity-60"
            >
              {user && game?.ready[user.id] ? "Unready" : "Ready Up"}
            </button>

            <button
              type="button"
              onClick={() => submitGameAction({ type: "reset" })}
              disabled={!game || game.phase !== "finished" || busy}
              className="glass-surface px-4 py-2 font-mono text-xs tracking-[0.14em] uppercase disabled:opacity-60"
            >
              Play Again
            </button>
          </article>
        </section>
      </main>
    </div>
  )
}

export default function SpeedTapPage() {
  return (
    <Suspense
      fallback={
        <div className="relative flex min-h-svh items-center justify-center bg-background px-4">
          <p className="glass-surface px-4 py-2 font-mono text-xs tracking-[0.16em] uppercase">
            Loading Speed Tap...
          </p>
        </div>
      }
    >
      <SpeedTapGame />
    </Suspense>
  )
}
