"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { FormEvent, useEffect, useState } from "react"

import {
  callRoomApi,
  ensureDemoUser,
  type DemoGameId,
} from "@/lib/multiplayer/client"

const games = [
  {
    id: "tic-tac-toe" as const,
    name: "Tic-Tac-Toe Arena",
    mode: "Turn-based multiplayer",
    tagline: "Classic strategy with rematches and shared room code play.",
  },
  {
    id: "speed-tap" as const,
    name: "Speed Tap Duel",
    mode: "Real-time multiplayer",
    tagline: "10-second tap race with synced countdown and winner reveal.",
  },
]

export default function GamesPage() {
  const router = useRouter()
  const [user, setUser] = useState<{ id: string; name: string } | null>(null)
  const [busyGameId, setBusyGameId] = useState<DemoGameId | null>(null)
  const [joinCode, setJoinCode] = useState<Record<DemoGameId, string>>({
    "tic-tac-toe": "",
    "speed-tap": "",
  })
  const [error, setError] = useState("")

  useEffect(() => {
    setUser(ensureDemoUser())
  }, [])

  const runAction = async (
    gameId: DemoGameId,
    action: "quick_match" | "create"
  ) => {
    if (!user) return
    setError("")
    setBusyGameId(gameId)

    try {
      const response = await callRoomApi({
        action,
        gameId,
        userId: user.id,
        userName: user.name,
      })
      if (response.error || !response.room) {
        setError(response.error || "Unable to open room.")
        return
      }

      router.push(`/games/${gameId}?room=${response.room.code}`)
    } finally {
      setBusyGameId(null)
    }
  }

  const handleJoin =
    (gameId: DemoGameId) => async (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault()
      if (!user) return
      const roomCode = joinCode[gameId].trim().toUpperCase()
      if (!roomCode) {
        setError("Enter a room code first.")
        return
      }

      setError("")
      setBusyGameId(gameId)

      try {
        const response = await callRoomApi({
          action: "join",
          gameId,
          roomCode,
          userId: user.id,
          userName: user.name,
        })

        if (response.error || !response.room) {
          setError(response.error || "Unable to join room.")
          return
        }

        router.push(`/games/${gameId}?room=${roomCode}`)
      } finally {
        setBusyGameId(null)
      }
    }

  return (
    <div className="relative flex min-h-svh flex-col overflow-hidden bg-background">
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-20 left-[-5%] h-96 w-96 rounded-full bg-primary/30" />
        <div className="absolute top-40 right-[-10%] h-[30rem] w-[30rem] rounded-full bg-accent/20" />
        <div className="absolute -bottom-16 left-1/3 h-72 w-72 rounded-full bg-rose-500/20" />
      </div>

      <header className="relative z-10 mx-4 mt-2 lg:mx-8">
        <nav className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between px-4 md:px-8">
          <Link
            href="/"
            className="glass-heading font-mono text-lg font-bold tracking-[0.08em]"
          >
            Gamen&apos;t
          </Link>
          <div className="flex items-center gap-2">
            <Link
              href="/plan"
              className="glass-surface px-4 py-2 font-mono text-xs tracking-[0.16em] uppercase"
            >
              Plan
            </Link>
            <Link
              href="/lobby"
              className="glass-surface px-4 py-2 font-mono text-xs tracking-[0.16em] uppercase"
            >
              Lobby
            </Link>
          </div>
        </nav>
      </header>

      <main className="relative z-10 mx-auto flex w-full max-w-7xl flex-1 flex-col gap-6 px-4 py-6 md:px-8 md:py-8">
        <section className="glass-base spectacle-grid space-y-3 p-6 md:p-8">
          <p className="glass-surface glass-body w-fit px-3 py-1 font-mono text-[10px] tracking-[0.25em] uppercase">
            Functional Multiplayer Demo
          </p>
          <p className="w-fit rounded-full border border-rose-300/40 bg-rose-400/20 px-3 py-1 font-mono text-[10px] tracking-[0.18em] text-rose-100 uppercase">
            New: redline mode
          </p>
          <h1 className="glass-heading font-serif text-4xl leading-[0.95] tracking-tight md:text-6xl">
            Join or Create Live Rooms
          </h1>
          <p className="glass-body max-w-4xl font-mono text-sm md:text-base">
            Quick Match finds random players. Private Room lets you share room
            codes with friends.
          </p>
          {error ? (
            <p className="font-mono text-xs text-destructive">{error}</p>
          ) : null}
          {user ? (
            <p className="glass-body font-mono text-xs">
              Signed in as {user.name}
            </p>
          ) : null}
        </section>

        <section className="grid gap-4 md:grid-cols-2">
          {games.map((game) => (
            <article key={game.id} className="chaos-card space-y-4 p-5">
              <div className="space-y-1">
                <p className="glass-body font-mono text-[10px] tracking-[0.2em] uppercase">
                  {game.mode}
                </p>
                <h2 className="glass-heading font-serif text-3xl">
                  {game.name}
                </h2>
                <p className="glass-body font-mono text-xs">{game.tagline}</p>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => runAction(game.id, "quick_match")}
                  disabled={busyGameId === game.id}
                  className="glass-surface border border-rose-300/35 bg-rose-500/20 px-4 py-2 font-mono text-xs tracking-[0.14em] text-rose-100 uppercase disabled:opacity-60"
                >
                  {busyGameId === game.id ? "Matching..." : "Quick Match"}
                </button>
                <button
                  type="button"
                  onClick={() => runAction(game.id, "create")}
                  disabled={busyGameId === game.id}
                  className="glass-surface px-4 py-2 font-mono text-xs tracking-[0.14em] uppercase disabled:opacity-60"
                >
                  Create Private Room
                </button>
              </div>

              <form onSubmit={handleJoin(game.id)} className="flex gap-2">
                <input
                  value={joinCode[game.id]}
                  onChange={(event) =>
                    setJoinCode((prev) => ({
                      ...prev,
                      [game.id]: event.target.value.toUpperCase(),
                    }))
                  }
                  placeholder="ROOM CODE"
                  className="glass-surface w-full px-3 py-2 font-mono text-xs tracking-[0.16em] uppercase outline-none"
                  maxLength={6}
                />
                <button
                  type="submit"
                  disabled={busyGameId === game.id}
                  className="glass-surface px-4 py-2 font-mono text-xs tracking-[0.14em] uppercase disabled:opacity-60"
                >
                  Join
                </button>
              </form>
            </article>
          ))}
        </section>
      </main>
    </div>
  )
}
