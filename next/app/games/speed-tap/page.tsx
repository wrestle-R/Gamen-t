"use client"

export const dynamic = "force-dynamic"

import { useSearchParams } from "next/navigation"
import { Suspense, useEffect, useEffectEvent, useState } from "react"

import { GameShell } from "@/components/games/GameShell"
import { useGameClock, useRoom } from "@/lib/multiplayer/use-room"

import type { SpeedTapState } from "@/lib/multiplayer/store"

function SpeedTapGame() {
  const params = useSearchParams()
  const roomCode = params.get("room")?.trim().toUpperCase() || ""
  return <RoomGame key={roomCode} roomCode={roomCode} />
}

function RoomGame({ roomCode }: { roomCode: string }) {
  const {
    room,
    user,
    loading,
    error,
    actionError,
    busy,
    retry,
    submitGameAction,
  } = useRoom("speed-tap", roomCode)
  const clock = useGameClock()
  const msLeft = (timestamp: number | null) =>
    timestamp && clock ? Math.max(0, timestamp - clock) : 0

  const game = room?.state as SpeedTapState | undefined
  const players = room?.players ?? []
  const opponent = players.find((player) =>
    user ? player.id !== user.id : false
  )
  const serverScore = user ? (game?.scores[user.id] ?? 0) : 0
  const [taps, setTaps] = useState({ round: 0, total: 0 })
  const round = game?.liveStartAt ?? 0
  const localScore = taps.round === round ? taps.total : 0
  const myScore =
    game?.phase === "live" ? Math.max(serverScore, localScore) : serverScore
  const canTap =
    game?.phase === "live" && !!clock && clock < (game.liveEndAt ?? 0)
  const sendTaps = useEffectEvent(() => {
    if (game?.phase !== "live" || busy || localScore <= serverScore) return
    void submitGameAction({ type: "record_taps", total: localScore, round })
  })
  useEffect(() => {
    if (game?.phase !== "live") return
    const timer = setInterval(sendTaps, 100)
    return () => clearInterval(timer)
  }, [game?.phase])
  const opponentScore = opponent ? (game?.scores[opponent.id] ?? 0) : 0
  const countdownLeft = Math.ceil(msLeft(game?.liveStartAt ?? null) / 1000)
  const raceLeft = Math.ceil(msLeft(game?.liveEndAt ?? null) / 1000)
  return (
    <GameShell
      gameId="speed-tap"
      title="Speed Tap Duel"
      subtitle="Ready up and tap as many times as you can in ten seconds."
      roomCode={roomCode}
      userName={user?.name}
      joined={Boolean(room)}
      loading={loading}
      error={error}
      actionError={actionError}
      retry={retry}
    >
      <section
        className={
          game?.phase === "countdown" || game?.phase === "live"
            ? "grid gap-4 md:grid-cols-[2fr_1fr]"
            : "grid gap-4"
        }
      >
        {(game?.phase === "countdown" || game?.phase === "live") && (
          <article className="glass-base spectacle-grid flex items-center justify-center p-8 md:p-10">
            <div className="w-full max-w-md space-y-4 text-center">
              <p className="glass-body font-mono text-xs tracking-[0.16em] uppercase">
                {game?.phase === "countdown" && `Starting in ${countdownLeft}s`}
                {game?.phase === "live" &&
                  (raceLeft > 0 ? `Time left ${raceLeft}s` : "Counting taps…")}
              </p>

              <p className="glass-heading font-serif text-6xl">{myScore}</p>

              <button
                type="button"
                onClick={() =>
                  setTaps((previous) => ({
                    round,
                    total: Math.min(
                      1000,
                      Math.max(
                        serverScore,
                        previous.round === round ? previous.total : 0
                      ) + 1
                    ),
                  }))
                }
                disabled={!canTap}
                className="glass-surface glass-action w-full touch-manipulation py-8 font-serif text-3xl uppercase select-none disabled:opacity-50"
              >
                Tap
              </button>
            </div>
          </article>
        )}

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
            {game?.phase === "waiting" &&
              (players.length < 2
                ? "Waiting for an opponent"
                : "Ready up to race")}
            {game?.phase === "countdown" && "Get ready"}
            {game?.phase === "live" && "Race in progress"}
          </p>
          <p className="glass-body font-mono text-xs">
            Players: {players.length}/2
          </p>
          <p className="glass-body font-mono text-xs">
            Opponent: {opponent?.name ?? "Waiting..."}
          </p>
          <p className="glass-body font-mono text-xs">
            You: {myScore} · {opponent?.name ?? "Opponent"}: {opponentScore}
          </p>
          {game?.phase === "waiting" && players.length === 2 && (
            <p className="glass-body font-mono text-xs">
              {players.filter((player) => game.ready[player.id]).length}/2 ready
            </p>
          )}

          {game?.phase === "waiting" && (
            <button
              type="button"
              onClick={() => submitGameAction({ type: "toggle_ready" })}
              disabled={busy || players.length < 2}
              className="glass-surface glass-action min-h-11 px-4 py-2 font-mono text-xs uppercase disabled:opacity-60"
            >
              {user && game.ready[user.id] ? "Unready" : "Ready Up"}
            </button>
          )}
          {game?.phase === "finished" && (
            <button
              type="button"
              onClick={() => submitGameAction({ type: "reset" })}
              disabled={busy}
              className="glass-surface glass-action min-h-11 px-4 py-2 font-mono text-xs uppercase disabled:opacity-60"
            >
              Play Again
            </button>
          )}
        </article>
      </section>
    </GameShell>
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
