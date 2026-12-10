"use client"

export const dynamic = "force-dynamic"

import { useSearchParams } from "next/navigation"
import { Suspense } from "react"

import { GameShell } from "@/components/games/GameShell"
import type { DemoRoomSnapshot } from "@/lib/multiplayer/client"
import { useRoom } from "@/lib/multiplayer/use-room"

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
  } = useRoom("tic-tac-toe", roomCode)

  const game = asState(room)
  const mySymbol = user ? game?.symbolByPlayerId[user.id] : undefined
  const playerIds = room?.players.map((player) => player.id) ?? []
  const myScore = user ? (game?.scores[user.id] ?? 0) : 0
  const opponent = room?.players.find((player) =>
    user ? player.id !== user.id : false
  )
  const opponentScore = opponent ? (game?.scores[opponent.id] ?? 0) : 0

  return (
    <GameShell
      gameId="tic-tac-toe"
      title="Tic-Tac-Toe Arena"
      subtitle="Connect three marks before your opponent."
      roomCode={roomCode}
      userName={user?.name}
      joined={Boolean(room)}
      loading={loading}
      error={error}
      actionError={actionError}
      retry={retry}
    >
      <section className="grid gap-4 md:grid-cols-[2fr_1fr]">
        <article className="glass-base spectacle-grid p-5 md:p-7">
          <p
            role="status"
            className="glass-heading mb-3 text-center font-serif text-2xl"
          >
            {game?.phase === "waiting" && "Waiting for player"}
            {game?.phase === "playing" &&
              (game.turn === mySymbol ? "Your turn" : "Opponent’s turn")}
            {game?.phase === "finished" &&
              (game.winner === "draw" ? "Draw" : `Winner: ${game.winner}`)}
          </p>
          <div className="mx-auto grid w-full max-w-md grid-cols-3 gap-2">
            {(game?.board ?? Array(9).fill(null)).map((cell, index) => (
              <button
                key={`cell-${index}`}
                type="button"
                aria-label={`Square ${index + 1}: ${cell ?? "empty"}`}
                onClick={() => submitGameAction({ type: "move", cell: index })}
                disabled={
                  !game ||
                  game.phase !== "playing" ||
                  game.turn !== mySymbol ||
                  cell !== null ||
                  !mySymbol ||
                  busy
                }
                className="glass-surface aspect-square font-serif text-4xl text-foreground disabled:opacity-70"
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

          <p className="glass-body font-mono text-xs">
            You: {mySymbol ?? "Spectator"}
          </p>
          <p className="glass-body font-mono text-xs">
            Players: {playerIds.length}/2
          </p>
          <p className="glass-body font-mono text-xs">
            You: {myScore} wins · Opponent: {opponentScore} wins
          </p>
          <p className="glass-body font-mono text-xs">
            Opponent: {opponent?.name ?? "Waiting..."}
          </p>
          {game?.phase === "finished" && (
            <button
              type="button"
              onClick={() => submitGameAction({ type: "rematch" })}
              disabled={busy || Boolean(user && game.rematchVotes[user.id])}
              className="glass-surface glass-action min-h-11 px-4 py-2 font-mono text-xs tracking-[0.14em] uppercase disabled:opacity-60"
            >
              {user && game.rematchVotes[user.id]
                ? "Rematch requested"
                : "Request Rematch"}
            </button>
          )}
        </article>
      </section>
    </GameShell>
  )
}

export default function TicTacToePage() {
  return (
    <Suspense
      fallback={
        <div className="relative flex min-h-svh items-center justify-center bg-background px-4">
          <p className="glass-surface glass-action min-h-11 px-4 py-2 font-mono text-xs tracking-[0.16em] uppercase">
            Loading Tic-Tac-Toe...
          </p>
        </div>
      }
    >
      <TicTacToeGame />
    </Suspense>
  )
}
