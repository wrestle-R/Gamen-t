"use client"

import { useSearchParams } from "next/navigation"
import { useEffect, useMemo, useState } from "react"

import {
  callRoomApi,
  ensureDemoUser,
  type DemoGameId,
  type DemoRoomSnapshot,
} from "@/lib/multiplayer/client"

import { GameShell } from "./GameShell"

type Props = {
  gameId: DemoGameId
  gamePath: string
  title: string
  subtitle: string
}

function msLeft(ts: number | null) {
  if (!ts) return 0
  return Math.max(0, ts - Date.now())
}

export function MultiplayerRoomClient({
  gameId,
  gamePath,
  title,
  subtitle,
}: Props) {
  const params = useSearchParams()
  const roomCode = params.get("room")?.toUpperCase() || ""

  const [user, setUser] = useState<{ id: string; name: string } | null>(null)
  const [room, setRoom] = useState<DemoRoomSnapshot | null>(null)
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [answerInput, setAnswerInput] = useState("")
  const [wordInput, setWordInput] = useState("")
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

    if (!user) return

    let active = true
    const bootstrap = async () => {
      const joined = await callRoomApi({
        action: "join",
        gameId,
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
        gameId,
        roomCode,
        userId: user.id,
      })
      if (!active) return
      if (!state.error && state.room) {
        setRoom(state.room)
      }
    }, 400)

    return () => {
      active = false
      window.clearInterval(poll)
    }
  }, [gameId, roomCode, user])

  const players = room?.players ?? []
  const state = (room?.state ?? {}) as Record<string, unknown>
  const currentTurnPlayerId = (state.turnPlayerId as string | undefined) ?? ""
  const currentTurnPlayer = players.find((p) => p.id === currentTurnPlayerId)
  const myId = user?.id ?? ""

  const submitGameAction = async (payload: unknown) => {
    if (!roomCode || !user || busy) return
    setBusy(true)
    setError("")
    const result = await callRoomApi({
      action: "game_action",
      gameId,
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

  const typingPrompt = (state.prompt as string | undefined) ?? ""
  const typingProgress =
    (state.progress as Record<string, number> | undefined) ?? {}
  const typingReady = (state.ready as Record<string, boolean> | undefined) ?? {}
  const typingPhase = (state.phase as string | undefined) ?? "waiting"
  const typingWinnerId = (state.winnerId as string | null | undefined) ?? null
  const typingCountdownLeft = Math.ceil(
    msLeft((state.liveStartAt as number | null | undefined) ?? null) / 1000
  )

  const reactionPhase = (state.phase as string | undefined) ?? "waiting"
  const reactionReady =
    (state.ready as Record<string, boolean> | undefined) ?? {}
  const reactionLiveAt = (state.liveAt as number | null | undefined) ?? null
  const reactionMs =
    (state.reactionMs as Record<string, number> | undefined) ?? {}
  const reactionWinnerId = (state.winnerId as string | null | undefined) ?? null
  const reactionCountdownLeft = Math.ceil(msLeft(reactionLiveAt) / 1000)

  const jeopardyScores =
    (state.scores as Record<string, number> | undefined) ?? {}
  const jeopardyQuestionId =
    (state.currentQuestionId as string | null | undefined) ?? null
  const jeopardyAnswered =
    (state.answered as Record<string, boolean> | undefined) ?? {}
  const questionBank = useMemo(
    () => [
      {
        id: "q1",
        clue: "This planet is known as the Red Planet.",
      },
      {
        id: "q2",
        clue: "2 + 2 * 2 equals this number.",
      },
      {
        id: "q3",
        clue: "The largest mammal on Earth.",
      },
    ],
    []
  )
  const currentQuestion = questionBank.find((q) => q.id === jeopardyQuestionId)

  const renderGamePanel = () => {
    if (gameId === "truth-or-dare") {
      const type = (state.currentType as string | null | undefined) ?? null
      const prompt = (state.currentPrompt as string | null | undefined) ?? null
      const isMyTurn = currentTurnPlayerId === myId
      return (
        <section className="grid gap-4 md:grid-cols-[2fr_1fr]">
          <article className="glass-base spectacle-grid space-y-3 p-5 md:p-7">
            <p className="glass-body font-mono text-xs">
              Turn: {currentTurnPlayer?.name ?? "Waiting..."}
            </p>
            <p className="glass-heading font-serif text-3xl">
              {type ? `${type.toUpperCase()} Prompt` : "Choose Truth or Dare"}
            </p>
            <p className="glass-body font-mono text-sm">
              {prompt ?? "No prompt yet."}
            </p>
          </article>
          <article className="glass-base spectacle-grid space-y-3 p-5">
            <button
              type="button"
              disabled={!isMyTurn || busy}
              onClick={() =>
                submitGameAction({ type: "choose", choice: "truth" })
              }
              className="glass-surface px-4 py-2 font-mono text-xs uppercase disabled:opacity-60"
            >
              Truth
            </button>
            <button
              type="button"
              disabled={!isMyTurn || busy}
              onClick={() =>
                submitGameAction({ type: "choose", choice: "dare" })
              }
              className="glass-surface px-4 py-2 font-mono text-xs uppercase disabled:opacity-60"
            >
              Dare
            </button>
            <button
              type="button"
              disabled={!isMyTurn || busy}
              onClick={() => submitGameAction({ type: "next_turn" })}
              className="glass-surface px-4 py-2 font-mono text-xs uppercase disabled:opacity-60"
            >
              Next Turn
            </button>
          </article>
        </section>
      )
    }

    if (gameId === "never-have-i-ever") {
      const statement =
        (state.currentStatement as string | null | undefined) ?? null
      const isMyTurn = currentTurnPlayerId === myId
      return (
        <section className="grid gap-4 md:grid-cols-[2fr_1fr]">
          <article className="glass-base spectacle-grid space-y-3 p-5 md:p-7">
            <p className="glass-body font-mono text-xs">
              Turn: {currentTurnPlayer?.name ?? "Waiting..."}
            </p>
            <p className="glass-heading font-serif text-3xl">Statement</p>
            <p className="glass-body font-mono text-sm">
              {statement ?? "Draw one to begin."}
            </p>
          </article>
          <article className="glass-base spectacle-grid space-y-3 p-5">
            <button
              type="button"
              disabled={!isMyTurn || busy}
              onClick={() => submitGameAction({ type: "draw_statement" })}
              className="glass-surface px-4 py-2 font-mono text-xs uppercase disabled:opacity-60"
            >
              Draw Statement
            </button>
            <button
              type="button"
              disabled={!isMyTurn || busy}
              onClick={() => submitGameAction({ type: "next_turn" })}
              className="glass-surface px-4 py-2 font-mono text-xs uppercase disabled:opacity-60"
            >
              Next Turn
            </button>
          </article>
        </section>
      )
    }

    if (gameId === "one-word-story") {
      const words = (state.words as string[] | undefined) ?? []
      const isMyTurn = currentTurnPlayerId === myId
      return (
        <section className="grid gap-4 md:grid-cols-[2fr_1fr]">
          <article className="glass-base spectacle-grid space-y-3 p-5 md:p-7">
            <p className="glass-body font-mono text-xs">
              Turn: {currentTurnPlayer?.name ?? "Waiting..."}
            </p>
            <p className="glass-heading font-serif text-3xl">Live Story</p>
            <p className="glass-body min-h-24 font-mono text-sm">
              {words.length ? words.join(" ") : "No words yet."}
            </p>
          </article>
          <article className="glass-base spectacle-grid space-y-3 p-5">
            <input
              value={wordInput}
              onChange={(e) => setWordInput(e.target.value)}
              placeholder="ONE WORD"
              className="glass-surface px-3 py-2 font-mono text-xs uppercase outline-none"
            />
            <button
              type="button"
              disabled={!isMyTurn || busy || !wordInput.trim()}
              onClick={() => {
                void submitGameAction({
                  type: "add_word",
                  word: wordInput.trim(),
                })
                setWordInput("")
              }}
              className="glass-surface px-4 py-2 font-mono text-xs uppercase disabled:opacity-60"
            >
              Submit Word
            </button>
          </article>
        </section>
      )
    }

    if (gameId === "simple-mafia") {
      const mafiaPhase = (state.phase as string | undefined) ?? "waiting"
      const alive = (state.alive as Record<string, boolean> | undefined) ?? {}
      const winner = (state.winner as string | null | undefined) ?? null
      return (
        <section className="grid gap-4 md:grid-cols-[2fr_1fr]">
          <article className="glass-base spectacle-grid space-y-3 p-5 md:p-7">
            <p className="glass-heading font-serif text-3xl">
              Phase: {mafiaPhase}
            </p>
            <p className="glass-body font-mono text-sm">
              {winner
                ? `Winner: ${winner}`
                : "Run quick votes to progress rounds."}
            </p>
            <div className="space-y-1">
              {players.map((player) => (
                <p key={player.id} className="glass-body font-mono text-xs">
                  {player.name}: {alive[player.id] ? "alive" : "eliminated"}
                </p>
              ))}
            </div>
          </article>
          <article className="glass-base spectacle-grid space-y-2 p-5">
            <button
              type="button"
              onClick={() => submitGameAction({ type: "start" })}
              disabled={busy}
              className="glass-surface px-4 py-2 font-mono text-xs uppercase disabled:opacity-60"
            >
              Start Game
            </button>
            {players.map((player) => (
              <button
                key={`night-${player.id}`}
                type="button"
                disabled={busy}
                onClick={() =>
                  submitGameAction({ type: "night_vote", targetId: player.id })
                }
                className="glass-surface px-4 py-2 font-mono text-xs uppercase disabled:opacity-60"
              >
                Night Vote {player.name}
              </button>
            ))}
            {players.map((player) => (
              <button
                key={`day-${player.id}`}
                type="button"
                disabled={busy}
                onClick={() =>
                  submitGameAction({ type: "day_vote", targetId: player.id })
                }
                className="glass-surface px-4 py-2 font-mono text-xs uppercase disabled:opacity-60"
              >
                Day Vote {player.name}
              </button>
            ))}
          </article>
        </section>
      )
    }

    if (gameId === "typing-race") {
      const myProgress = typingProgress[myId] ?? 0
      const isLive = typingPhase === "live"
      return (
        <section className="grid gap-4 md:grid-cols-[2fr_1fr]">
          <article className="glass-base spectacle-grid space-y-4 p-5 md:p-7">
            <p className="glass-body font-mono text-xs uppercase">Prompt</p>
            <p className="glass-heading font-serif text-3xl">
              {typingPrompt || "..."}
            </p>
            <p className="glass-body font-mono text-xs">
              {typingPhase === "waiting" && "Waiting for both players"}
              {typingPhase === "countdown" &&
                `Starting in ${typingCountdownLeft}s`}
              {typingPhase === "live" && "Race live"}
              {typingPhase === "finished" && "Race complete"}
            </p>
            <p className="glass-body font-mono text-sm">
              Your progress: {myProgress}%
            </p>
          </article>
          <article className="glass-base spectacle-grid space-y-3 p-5">
            <button
              type="button"
              disabled={busy || isLive}
              onClick={() => submitGameAction({ type: "toggle_ready" })}
              className="glass-surface px-4 py-2 font-mono text-xs uppercase disabled:opacity-60"
            >
              {typingReady[myId] ? "Unready" : "Ready Up"}
            </button>
            <button
              type="button"
              disabled={busy || !isLive}
              onClick={() =>
                submitGameAction({
                  type: "submit_progress",
                  progress: Math.min(100, myProgress + 20),
                })
              }
              className="glass-surface px-4 py-2 font-mono text-xs uppercase disabled:opacity-60"
            >
              +20% Progress
            </button>
            <button
              type="button"
              disabled={busy || typingPhase !== "finished"}
              onClick={() => submitGameAction({ type: "reset" })}
              className="glass-surface px-4 py-2 font-mono text-xs uppercase disabled:opacity-60"
            >
              Play Again
            </button>
            <p className="glass-body font-mono text-xs">
              {typingWinnerId
                ? typingWinnerId === myId
                  ? "You win"
                  : "You lose"
                : "No winner yet"}
            </p>
          </article>
        </section>
      )
    }

    if (gameId === "reaction-speed-tap") {
      return (
        <section className="grid gap-4 md:grid-cols-[2fr_1fr]">
          <article className="glass-base spectacle-grid flex items-center justify-center p-8 md:p-10">
            <div className="w-full max-w-md space-y-4 text-center">
              <p className="glass-body font-mono text-xs uppercase">
                {reactionPhase === "waiting" && "Waiting for both players"}
                {reactionPhase === "armed" &&
                  `Get ready ${reactionCountdownLeft}s`}
                {reactionPhase === "live" && "LIVE - TAP NOW"}
                {reactionPhase === "finished" && "Round complete"}
              </p>
              <button
                type="button"
                disabled={busy}
                onClick={() => submitGameAction({ type: "tap" })}
                className="glass-surface w-full border border-rose-300/40 bg-rose-500/20 py-8 font-serif text-3xl tracking-[0.08em] text-rose-100 uppercase disabled:opacity-50"
              >
                Tap
              </button>
            </div>
          </article>
          <article className="glass-base spectacle-grid space-y-3 p-5">
            <button
              type="button"
              disabled={busy || reactionPhase === "live"}
              onClick={() => submitGameAction({ type: "toggle_ready" })}
              className="glass-surface px-4 py-2 font-mono text-xs uppercase disabled:opacity-60"
            >
              {reactionReady[myId] ? "Unready" : "Ready Up"}
            </button>
            <button
              type="button"
              disabled={busy || reactionPhase !== "finished"}
              onClick={() => submitGameAction({ type: "reset" })}
              className="glass-surface px-4 py-2 font-mono text-xs uppercase disabled:opacity-60"
            >
              Play Again
            </button>
            <p className="glass-body font-mono text-xs">
              Your reaction: {reactionMs[myId] || 0}ms
            </p>
            <p className="glass-body font-mono text-xs">
              {reactionWinnerId
                ? reactionWinnerId === myId
                  ? "You win"
                  : "You lose"
                : "No winner yet"}
            </p>
          </article>
        </section>
      )
    }

    if (gameId === "jeopardy-lite") {
      const myScore = jeopardyScores[myId] ?? 0
      const remaining = questionBank.filter(
        (q) => !jeopardyAnswered[q.id]
      ).length
      return (
        <section className="grid gap-4 md:grid-cols-[2fr_1fr]">
          <article className="glass-base spectacle-grid space-y-3 p-5 md:p-7">
            <p className="glass-body font-mono text-xs">
              Questions left: {remaining}
            </p>
            <p className="glass-heading font-serif text-3xl">
              {currentQuestion ? currentQuestion.clue : "No active clue"}
            </p>
            <input
              value={answerInput}
              onChange={(e) => setAnswerInput(e.target.value)}
              placeholder="Your answer"
              className="glass-surface px-3 py-2 font-mono text-xs outline-none"
            />
            <button
              type="button"
              disabled={busy || !currentQuestion || !answerInput.trim()}
              onClick={() => {
                void submitGameAction({
                  type: "submit_answer",
                  answer: answerInput,
                })
                setAnswerInput("")
              }}
              className="glass-surface px-4 py-2 font-mono text-xs uppercase disabled:opacity-60"
            >
              Submit Answer
            </button>
          </article>
          <article className="glass-base spectacle-grid space-y-3 p-5">
            <button
              type="button"
              disabled={busy || !remaining}
              onClick={() => submitGameAction({ type: "next_question" })}
              className="glass-surface px-4 py-2 font-mono text-xs uppercase disabled:opacity-60"
            >
              Next Question
            </button>
            <p className="glass-body font-mono text-xs">
              Your score: {myScore}
            </p>
            {players.map((player) => (
              <p key={player.id} className="glass-body font-mono text-xs">
                {player.name}: {jeopardyScores[player.id] ?? 0}
              </p>
            ))}
          </article>
        </section>
      )
    }

    return (
      <section className="glass-base spectacle-grid p-5">
        <p className="glass-body font-mono text-xs">Unsupported game view.</p>
      </section>
    )
  }

  void clock

  return (
    <GameShell
      title={title}
      subtitle={subtitle}
      roomCode={roomCode}
      userName={user?.name}
      loading={loading}
      error={error}
      gamePath={gamePath}
    >
      {renderGamePanel()}
    </GameShell>
  )
}
