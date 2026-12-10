"use client"

import { useEffect, useEffectEvent, useState } from "react"

import type { DemoRoomSnapshot } from "@/lib/multiplayer/client"
import type {
  ReactionSpeedTapState,
  TypingRaceState,
} from "@/lib/multiplayer/store"
import { useGameClock } from "@/lib/multiplayer/use-room"

type TimedGameProps = {
  players: DemoRoomSnapshot["players"]
  myId: string
  busy: boolean
  submitGameAction: (action: unknown) => Promise<boolean>
}

const primary =
  "glass-surface glass-action min-h-11 px-4 py-2 font-mono text-xs uppercase disabled:opacity-60"

function resultText(winnerId: string | null, myId: string) {
  return winnerId ? (winnerId === myId ? "You won" : "Opponent won") : "Draw"
}

export function TypingRacePanel({
  state,
  players,
  myId,
  busy,
  submitGameAction,
}: TimedGameProps & {
  state: TypingRaceState
}) {
  const clock = useGameClock()
  const countdown =
    clock && state.liveStartAt
      ? Math.max(1, Math.ceil((state.liveStartAt - clock) / 1000))
      : 3
  const [input, setInput] = useState("")
  const [sent, setSent] = useState("")
  const round = state.liveStartAt
  const isLive = state.phase === "live"
  const canReady = players.length === 2
  const title = {
    waiting: canReady ? "Both players, ready up" : "Waiting for an opponent",
    countdown: `Starts in ${countdown}s`,
    live: "Type the phrase",
    finished: resultText(state.winnerId, myId),
  }[state.phase]

  const syncText = useEffectEvent(async () => {
    if (!round || !isLive || busy || input === sent) return
    if (await submitGameAction({ type: "submit_text", text: input, round }))
      setSent(input)
  })

  useEffect(() => {
    if (!isLive) return
    const timer = setInterval(() => void syncText(), 120)
    return () => clearInterval(timer)
  }, [isLive])

  return (
    <section className="grid gap-4 md:grid-cols-[2fr_1fr]">
      <article className="glass-base spectacle-grid flex min-w-0 flex-col gap-4 p-5 md:p-7">
        <h2
          className="glass-heading font-serif text-3xl"
          aria-live={state.phase === "countdown" ? "off" : "polite"}
        >
          {title}
        </h2>
        {isLive && (
          <>
            <p className="glass-body font-mono text-lg">{state.prompt}</p>
            <input
              aria-label="Type the displayed phrase"
              autoCapitalize="none"
              autoComplete="off"
              autoCorrect="off"
              spellCheck={false}
              onPaste={(event) => event.preventDefault()}
              value={input}
              maxLength={150}
              onChange={(event) => setInput(event.target.value)}
              className="glass-surface w-full px-3 py-3 font-mono text-base"
            />
          </>
        )}
        {state.phase === "waiting" && (
          <button
            type="button"
            disabled={busy || !canReady}
            onClick={() => submitGameAction({ type: "toggle_ready" })}
            className={primary}
          >
            {state.ready[myId] ? "Unready" : "Ready Up"}
          </button>
        )}
        {state.phase === "finished" && (
          <button
            type="button"
            disabled={busy}
            onClick={() => submitGameAction({ type: "reset" })}
            className={primary}
          >
            Play Again
          </button>
        )}
      </article>
      <article className="glass-base spectacle-grid flex min-w-0 flex-col gap-3 p-5">
        <h2 className="glass-heading font-serif text-xl">Race standings</h2>
        {players.map((player) => {
          const progress = state.progress[player.id] ?? 0
          const wpm = state.wordsPerMinute?.[player.id]
          return (
            <div key={player.id} className="grid gap-1 text-xs">
              <p className="glass-body font-mono break-words">
                {player.id === myId ? "You" : player.name}
                {state.phase === "waiting"
                  ? state.ready[player.id]
                    ? " · Ready"
                    : " · Not ready"
                  : ` · ${progress}%`}
                {wpm ? ` · ${wpm} WPM` : ""}
              </p>
              {state.phase !== "waiting" && (
                <progress
                  aria-label={`${player.name} typing progress`}
                  max={100}
                  value={progress}
                  className="h-2 w-full accent-primary"
                />
              )}
            </div>
          )
        })}
      </article>
    </section>
  )
}

export function ReactionPanel({
  state,
  players,
  myId,
  busy,
  submitGameAction,
}: TimedGameProps & {
  state: ReactionSpeedTapState
}) {
  const submitted = state.reactionMs[myId] != null
  const title = {
    waiting:
      players.length < 2 ? "Waiting for an opponent" : "Both players, ready up",
    armed: "Wait for the cue",
    live: submitted ? "Waiting for your opponent" : "Tap now",
    finished: resultText(state.winnerId, myId),
  }[state.phase]

  return (
    <section className="grid gap-4 md:grid-cols-[2fr_1fr]">
      <article className="glass-base spectacle-grid flex min-w-0 flex-col gap-4 p-5 md:p-7">
        <h2 className="glass-heading font-serif text-3xl" role="status">
          {title}
        </h2>
        {(state.phase === "armed" || state.phase === "live") && (
          <button
            type="button"
            disabled={busy || state.phase !== "live" || submitted}
            onClick={() => submitGameAction({ type: "tap" })}
            className="glass-surface glass-action w-full touch-manipulation py-8 font-serif text-3xl uppercase select-none disabled:opacity-50"
          >
            {state.phase === "armed" ? "Wait for the cue…" : "Tap"}
          </button>
        )}
        {state.phase === "waiting" && (
          <button
            type="button"
            disabled={busy || players.length < 2}
            onClick={() => submitGameAction({ type: "toggle_ready" })}
            className={primary}
          >
            {state.ready[myId] ? "Unready" : "Ready Up"}
          </button>
        )}
        {state.phase === "finished" && (
          <button
            type="button"
            disabled={busy}
            onClick={() => submitGameAction({ type: "reset" })}
            className={primary}
          >
            Play Again
          </button>
        )}
      </article>
      <article className="glass-base spectacle-grid flex min-w-0 flex-col gap-3 p-5">
        <h2 className="glass-heading font-serif text-xl">Players</h2>
        {players.map((player) => {
          const result = state.reactionMs[player.id]
          return (
            <p
              key={player.id}
              className="glass-body font-mono text-xs break-words"
            >
              {player.id === myId ? "You" : player.name}
              {state.phase === "waiting"
                ? state.ready[player.id]
                  ? " · Ready"
                  : " · Not ready"
                : ""}
              {state.phase === "finished"
                ? result == null
                  ? " · No tap"
                  : ` · ${result} ms`
                : ""}
            </p>
          )
        })}
      </article>
    </section>
  )
}
