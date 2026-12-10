"use client"

import { useState } from "react"

import type { DemoRoomSnapshot } from "@/lib/multiplayer/client"

type Props = {
  room: DemoRoomSnapshot
  busy: boolean
  submitGameAction: (action: unknown) => Promise<boolean>
}

type TurnState = { turnPlayerId: string | null }
type StoryState = TurnState & { words: string[] }
type PromptState = TurnState & {
  currentPrompt?: string | null
  currentType?: "truth" | "dare" | null
  currentStatement?: string | null
  ownResponse?: boolean | null
  responseCount?: number
  haveCount?: number | null
  revealed?: boolean
}
type MafiaState = {
  phase: "waiting" | "day" | "night" | "finished"
  round: number
  voteKey: string
  alive: Record<string, boolean>
  winner: "mafia" | "villagers" | null
  ownRole: "mafia" | "villager" | null
  hasVoted: boolean
  revealedRoles?: Record<string, string>
}
type QuizState = {
  phase: "waiting" | "playing" | "finished"
  scores: Record<string, number>
  clue: { text: string; points: number } | null
  questionKey: string | null
  hasAttempted: boolean
  remaining: number
  lastResult: { answer: string; playerId: string | null; points: number } | null
}

const columns = "grid gap-4 md:grid-cols-[2fr_1fr]"
const panel = "glass-base spectacle-grid flex min-w-0 flex-col gap-3 p-5 md:p-7"
const primary =
  "glass-surface glass-action min-h-11 px-4 py-2 font-mono text-xs uppercase disabled:opacity-60"
const secondary =
  "glass-surface min-h-11 px-4 py-2 font-mono text-xs uppercase disabled:opacity-60"
const field =
  "glass-surface w-full min-w-0 px-3 py-3 font-mono text-base disabled:opacity-60"

function playerName(room: DemoRoomSnapshot, id: string | null) {
  if (id === room.selfId) return "You"
  return room.players.find((player) => player.id === id)?.name ?? "A player"
}

function turnLabel(room: DemoRoomSnapshot, state: TurnState) {
  if (room.playerCount < 2) return "Invite another player to begin"
  if (state.turnPlayerId === room.selfId) return "Your turn"
  return `Waiting for ${playerName(room, state.turnPlayerId)}`
}

function Roster({
  room,
  turn,
}: {
  room: DemoRoomSnapshot
  turn: string | null
}) {
  return (
    <article className={panel}>
      <h2 className="glass-heading font-serif text-xl">
        Players {room.playerCount}/{room.maxPlayers}
      </h2>
      <ul className="grid gap-2">
        {room.players.map((player) => (
          <li
            key={player.id}
            className="glass-body font-mono text-xs break-words"
          >
            {playerName(room, player.id)}
            {room.playerCount >= 2 && turn === player.id
              ? " · Current turn"
              : ""}
          </li>
        ))}
      </ul>
    </article>
  )
}

export function StoryPanel({ room, busy, submitGameAction }: Props) {
  const state = room.state as StoryState
  const [word, setWord] = useState("")
  const canPlay =
    room.playerCount >= 2 &&
    state.turnPlayerId === room.selfId &&
    state.words.length < 500

  return (
    <section className={columns}>
      <article className={panel}>
        <h2 className="glass-heading font-serif text-3xl">Live story</h2>
        <p role="status" className="glass-body font-mono text-xs break-words">
          {turnLabel(room, state)}
        </p>
        <p className="glass-body font-mono text-sm wrap-anywhere">
          {state.words.join(" ") || "Write the first word to start the story."}
        </p>
        {state.words.length === 500 && (
          <p className="glass-body font-mono text-xs">
            Story complete. Open a new room to start another.
          </p>
        )}
        <form
          className="grid gap-2"
          onSubmit={async (event) => {
            event.preventDefault()
            if (await submitGameAction({ type: "add_word", word }))
              setWord((current) => (current === word ? "" : current))
          }}
        >
          <input
            aria-label="One word"
            value={word}
            onChange={(event) => setWord(event.target.value)}
            disabled={!canPlay}
            placeholder="Enter one word"
            maxLength={80}
            className={field}
          />
          <button
            type="submit"
            disabled={!canPlay || busy || !word.trim()}
            className={primary}
          >
            Submit Word
          </button>
        </form>
      </article>
      <Roster room={room} turn={state.turnPlayerId} />
    </section>
  )
}

export function PromptPanel({ room, busy, submitGameAction }: Props) {
  const state = room.state as PromptState
  const truthGame = room.gameId === "truth-or-dare"
  const canPlay = room.playerCount >= 2 && !busy
  const active = state.turnPlayerId === room.selfId
  const prompt = truthGame ? state.currentPrompt : state.currentStatement

  return (
    <section className={columns}>
      <article className={panel}>
        <p role="status" className="glass-body font-mono text-xs break-words">
          {turnLabel(room, state)}
        </p>
        <h2 className="glass-heading font-serif text-3xl">
          {truthGame
            ? state.currentType === "truth"
              ? "Truth"
              : state.currentType === "dare"
                ? "Dare"
                : "Choose Truth or Dare"
            : "Draw a statement"}
        </h2>
        {prompt && <p className="glass-body font-mono text-base">{prompt}</p>}
        {!truthGame &&
          prompt &&
          (state.revealed ? (
            <p role="status" className="glass-body font-mono text-sm">
              {state.haveCount} have ·{" "}
              {Number(state.responseCount) - Number(state.haveCount)} have never
            </p>
          ) : (
            <p role="status" className="glass-body font-mono text-sm">
              {state.ownResponse != null ? "Response recorded. " : ""}
              {state.responseCount}/{room.playerCount} responses
            </p>
          ))}
        <div className="flex flex-wrap gap-2">
          {truthGame && !prompt && (
            <>
              <button
                type="button"
                disabled={!canPlay || !active}
                onClick={() =>
                  submitGameAction({ type: "choose", choice: "truth" })
                }
                className={primary}
              >
                Truth
              </button>
              <button
                type="button"
                disabled={!canPlay || !active}
                onClick={() =>
                  submitGameAction({ type: "choose", choice: "dare" })
                }
                className={primary}
              >
                Dare
              </button>
            </>
          )}
          {!truthGame && !prompt && (
            <button
              type="button"
              disabled={!canPlay || !active}
              onClick={() => submitGameAction({ type: "draw_statement" })}
              className={primary}
            >
              Draw Statement
            </button>
          )}
          {!truthGame && prompt && !state.revealed && (
            <>
              <button
                type="button"
                disabled={!canPlay || state.ownResponse != null}
                onClick={() =>
                  submitGameAction({ type: "respond", have: true })
                }
                className={primary}
              >
                I Have
              </button>
              <button
                type="button"
                disabled={!canPlay || state.ownResponse != null}
                onClick={() =>
                  submitGameAction({ type: "respond", have: false })
                }
                className={primary}
              >
                I Have Never
              </button>
              {active && (
                <button
                  type="button"
                  disabled={!canPlay}
                  onClick={() => submitGameAction({ type: "reveal" })}
                  className={secondary}
                >
                  Reveal Responses
                </button>
              )}
            </>
          )}
          {prompt && (truthGame || state.revealed) && (
            <button
              type="button"
              disabled={!canPlay || !active}
              onClick={() => submitGameAction({ type: "next_turn" })}
              className={primary}
            >
              Next Turn
            </button>
          )}
        </div>
      </article>
      <Roster room={room} turn={state.turnPlayerId} />
    </section>
  )
}

export function MafiaPanel({ room, busy, submitGameAction }: Props) {
  const state = room.state as MafiaState
  const host = room.hostId === room.selfId
  const canVote =
    state.alive[room.selfId] &&
    !state.hasVoted &&
    (state.phase === "day" ||
      (state.phase === "night" && state.ownRole === "mafia"))
  const title = {
    waiting: "Waiting to start",
    day: `Round ${state.round} · Day`,
    night: `Round ${state.round} · Night`,
    finished: state.winner === "mafia" ? "Mafia wins" : "Villagers win",
  }[state.phase]

  return (
    <section className={columns}>
      <article className={panel}>
        <h2 role="status" className="glass-heading font-serif text-3xl">
          {title}
        </h2>
        {state.ownRole && (
          <p className="glass-body font-mono text-sm capitalize">
            Your role: {state.ownRole}
          </p>
        )}
        {state.phase === "waiting" && (
          <p className="glass-body font-mono text-sm">
            At least 3 players are needed.
          </p>
        )}
        {state.phase === "day" && (
          <p className="glass-body font-mono text-sm">
            {state.hasVoted
              ? "Vote submitted. Waiting for the other players."
              : canVote
                ? "Vote to eliminate one player. A tie skips the elimination."
                : "You’ve been eliminated. You can watch the vote."}
          </p>
        )}
        {state.phase === "night" && (
          <p className="glass-body font-mono text-sm">
            {canVote
              ? "Choose a player to eliminate."
              : "Waiting for Mafia to choose."}
          </p>
        )}
        {(state.phase === "waiting" || state.phase === "finished") &&
          (host ? (
            <button
              type="button"
              disabled={busy || room.playerCount < 3}
              onClick={() => submitGameAction({ type: "start" })}
              className={primary}
            >
              {state.phase === "finished" ? "Play Again" : "Start Game"}
            </button>
          ) : (
            <p className="glass-body font-mono text-xs">
              The host starts the round.
            </p>
          ))}
        {canVote && (
          <div className="flex flex-wrap gap-2">
            {room.players
              .filter(
                (player) => player.id !== room.selfId && state.alive[player.id]
              )
              .map((player) => (
                <button
                  key={player.id}
                  type="button"
                  disabled={busy}
                  onClick={() =>
                    submitGameAction({
                      type: state.phase === "day" ? "day_vote" : "night_vote",
                      targetId: player.id,
                      voteKey: state.voteKey,
                    })
                  }
                  className={primary}
                >
                  Vote {player.name}
                </button>
              ))}
          </div>
        )}
      </article>
      <article className={panel}>
        <h2 className="glass-heading font-serif text-xl">
          Players {room.playerCount}/{room.maxPlayers}
        </h2>
        {room.players.map((player) => (
          <p
            key={player.id}
            className="glass-body font-mono text-xs break-words"
          >
            {playerName(room, player.id)}
            {room.hostId === player.id ? " · Host" : ""}
            {state.phase !== "waiting"
              ? state.alive[player.id]
                ? " · Alive"
                : " · Eliminated"
              : ""}
            {state.revealedRoles?.[player.id]
              ? ` · ${state.revealedRoles[player.id]}`
              : ""}
          </p>
        ))}
      </article>
    </section>
  )
}

export function QuizPanel({ room, busy, submitGameAction }: Props) {
  const state = room.state as QuizState
  const [answer, setAnswer] = useState("")
  const host = room.hostId === room.selfId
  const finished = state.phase === "finished"
  const result = state.lastResult
  const best = Math.max(
    0,
    ...room.players.map((player) => state.scores[player.id] ?? 0)
  )
  const leaders = room.players.filter(
    (player) => state.scores[player.id] === best
  )

  return (
    <section className={columns}>
      <article className={panel}>
        <p className="glass-body font-mono text-xs">
          {state.remaining} clues left
        </p>
        <h2 className="glass-heading font-serif text-3xl">
          {state.clue
            ? state.clue.text
            : finished
              ? "Quiz complete"
              : "Ready for the next clue"}
        </h2>
        {state.clue && (
          <>
            <p className="glass-body font-mono text-xs">
              {state.clue.points} points
            </p>
            {state.hasAttempted ? (
              <p role="status" className="glass-body font-mono text-sm">
                Incorrect. The other players can still answer.
              </p>
            ) : (
              <form
                className="grid gap-2"
                onSubmit={async (event) => {
                  event.preventDefault()
                  if (
                    await submitGameAction({
                      type: "submit_answer",
                      answer,
                      questionKey: state.questionKey,
                    })
                  )
                    setAnswer((current) => (current === answer ? "" : current))
                }}
              >
                <input
                  aria-label="Your answer"
                  placeholder="Your answer"
                  value={answer}
                  onChange={(event) => setAnswer(event.target.value)}
                  className={field}
                  maxLength={200}
                />
                <button
                  type="submit"
                  disabled={busy || !answer.trim()}
                  className={primary}
                >
                  Submit Answer
                </button>
              </form>
            )}
            {host && (
              <div className="mt-1 border-t border-white/15 pt-3">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => submitGameAction({ type: "skip_question" })}
                  className={secondary}
                >
                  Reveal Answer
                </button>
              </div>
            )}
          </>
        )}
        {result && (
          <p role="status" className="glass-body font-mono text-sm">
            Answer: {result.answer}.{" "}
            {result.playerId
              ? `${playerName(room, result.playerId)} earned ${result.points} points.`
              : "No points awarded."}
          </p>
        )}
        {finished && (
          <p className="glass-body font-mono text-sm">
            {leaders.length === 1
              ? `Winner: ${playerName(room, leaders[0].id)}`
              : "Draw"}
          </p>
        )}
        {!state.clue && host && (
          <button
            type="button"
            disabled={busy}
            onClick={() =>
              submitGameAction({
                type: finished ? "replay_quiz" : "next_question",
              })
            }
            className={primary}
          >
            {finished ? "Play Again" : "Next Clue"}
          </button>
        )}
        {!state.clue && !host && !finished && (
          <p className="glass-body font-mono text-xs">
            The host opens the next clue.
          </p>
        )}
      </article>
      <article className={panel}>
        <h2 className="glass-heading font-serif text-xl">Scores</h2>
        {room.players.map((player) => (
          <p
            key={player.id}
            className="glass-body font-mono text-xs break-words"
          >
            {playerName(room, player.id)} · {state.scores[player.id] ?? 0}{" "}
            points
          </p>
        ))}
      </article>
    </section>
  )
}
