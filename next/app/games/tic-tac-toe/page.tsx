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

type BoardCell = "X" | "O" | null

type TicTacToeState = {
  phase: "waiting" | "playing" | "finished"
  board: BoardCell[]
  turn: "X" | "O"
  winner: "X" | "O" | "draw" | null
  symbolByPlayerId: Record<string, "X" | "O">
  scores: Record<string, number>
  rematchVotes: Record<string, boolean>
}

function asState(room: DemoRoomSnapshot | null): TicTacToeState | null {
  if (!room) return null
  return room.state as TicTacToeState
}

function TicTacToeGame() {
  const params = useSearchParams()
  const roomCode = params.get("room")?.toUpperCase() || ""
  const [user, setUser] = useState<{ id: string; name: string } | null>(null)

  const [room, setRoom] = useState<DemoRoomSnapshot | null>(null)
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(true)
  const [actionBusy, setActionBusy] = useState(false)

  useEffect(() => {
    setUser(ensureDemoUser())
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
        gameId: "tic-tac-toe",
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
        gameId: "tic-tac-toe",
        roomCode,
        userId: user.id,
      })
      if (!active) return
      if (!state.error && state.room) {
        setRoom(state.room)
      }
    }, 700)

    return () => {
      active = false
      window.clearInterval(poll)
    }
  }, [roomCode, user])

  const game = asState(room)
  const mySymbol = user ? game?.symbolByPlayerId[user.id] : undefined
  const playerIds = room?.players.map((player) => player.id) ?? []
  const myScore = user ? (game?.scores[user.id] ?? 0) : 0
  const opponent = room?.players.find((player) =>
    user ? player.id !== user.id : false
  )
  const opponentScore = opponent ? (game?.scores[opponent.id] ?? 0) : 0

  const playMove = async (cell: number) => {
    if (!roomCode || actionBusy || !user) return
    setActionBusy(true)
    setError("")
    const result = await callRoomApi({
      action: "game_action",
      gameId: "tic-tac-toe",
      roomCode,
      userId: user.id,
      payload: { type: "move", cell },
    })
    if (result.error) {
      setError(result.error)
    }
    if (result.room) {
      setRoom(result.room)
    }
    setActionBusy(false)
  }

  const requestRematch = async () => {
    if (!roomCode || actionBusy || !user) return
    setActionBusy(true)
    const result = await callRoomApi({
      action: "game_action",
      gameId: "tic-tac-toe",
      roomCode,
      userId: user.id,
      payload: { type: "rematch" },
    })
    if (result.error) {
      setError(result.error)
    }
    if (result.room) {
      setRoom(result.room)
    }
    setActionBusy(false)
  }

  const copyInvite = async () => {
    const url = `${window.location.origin}/games/tic-tac-toe?room=${roomCode}`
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
            Tic-Tac-Toe Arena
          </h1>
          <p className="glass-body font-mono text-xs tracking-[0.14em] uppercase">
            Functional multiplayer with room code sharing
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
          <article className="glass-base spectacle-grid p-5 md:p-7">
            <div className="mx-auto grid w-full max-w-md grid-cols-3 gap-2">
              {(game?.board ?? Array(9).fill(null)).map((cell, index) => (
                <button
                  key={`cell-${index}`}
                  type="button"
                  onClick={() => playMove(index)}
                  disabled={
                    !game ||
                    game.phase !== "playing" ||
                    game.turn !== mySymbol ||
                    cell !== null ||
                    !mySymbol ||
                    actionBusy
                  }
                  className="glass-surface h-24 font-serif text-4xl text-foreground disabled:opacity-70"
                >
                  {cell ?? ""}
                </button>
              ))}
            </div>
          </article>

          <article className="glass-base spectacle-grid space-y-3 p-5">
            <p className="glass-body font-mono text-[10px] tracking-[0.16em] uppercase">
              Match Status
            </p>
            <p className="glass-heading font-serif text-3xl">
              {game?.phase === "waiting" && "Waiting for player"}
              {game?.phase === "playing" && `Turn: ${game.turn}`}
              {game?.phase === "finished" &&
                (game.winner === "draw" ? "Draw" : `Winner: ${game.winner}`)}
            </p>
            <p className="glass-body font-mono text-xs">
              You: {mySymbol ?? "Spectator"}
            </p>
            <p className="glass-body font-mono text-xs">
              Players: {playerIds.length}/2
            </p>
            <p className="glass-body font-mono text-xs">
              Score: {myScore} - {opponentScore}
            </p>
            <p className="glass-body font-mono text-xs">
              Opponent: {opponent?.name ?? "Waiting..."}
            </p>
            <button
              type="button"
              onClick={requestRematch}
              disabled={!game || game.phase !== "finished" || actionBusy}
              className="glass-surface px-4 py-2 font-mono text-xs tracking-[0.14em] uppercase disabled:opacity-60"
            >
              Request Rematch
            </button>
          </article>
        </section>
      </main>
    </div>
  )
}

export default function TicTacToePage() {
  return (
    <Suspense
      fallback={
        <div className="relative flex min-h-svh items-center justify-center bg-background px-4">
          <p className="glass-surface px-4 py-2 font-mono text-xs tracking-[0.16em] uppercase">
            Loading Tic-Tac-Toe...
          </p>
        </div>
      }
    >
      <TicTacToeGame />
    </Suspense>
  )
}
