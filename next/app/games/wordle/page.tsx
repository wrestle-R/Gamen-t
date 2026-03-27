"use client"

import Link from "next/link"
import { useMemo, useState } from "react"

const WORDS = ["PARTY", "GLASS", "PIXEL", "GAMES", "QUEST", "TEAMS", "SCORE"]

type CellState = "correct" | "present" | "absent"

function evaluateGuess(guess: string, answer: string): CellState[] {
  const states: CellState[] = Array(5).fill("absent")
  const answerChars = answer.split("")
  const guessChars = guess.split("")

  for (let i = 0; i < 5; i += 1) {
    if (guessChars[i] === answerChars[i]) {
      states[i] = "correct"
      answerChars[i] = "*"
      guessChars[i] = "_"
    }
  }

  for (let i = 0; i < 5; i += 1) {
    if (states[i] === "correct") continue
    const idx = answerChars.indexOf(guessChars[i])
    if (idx !== -1) {
      states[i] = "present"
      answerChars[idx] = "*"
    }
  }

  return states
}

export default function WordlePage() {
  const [answer, setAnswer] = useState(
    () => WORDS[Math.floor(Math.random() * WORDS.length)]
  )
  const [guess, setGuess] = useState("")
  const [guesses, setGuesses] = useState<string[]>([])
  const [results, setResults] = useState<CellState[][]>([])
  const [message, setMessage] = useState("")

  const finished = useMemo(
    () => guesses.includes(answer) || guesses.length >= 6,
    [answer, guesses]
  )

  const won = guesses.includes(answer)

  const submit = () => {
    const clean = guess.trim().toUpperCase()
    if (finished) return
    if (clean.length !== 5) {
      setMessage("Enter a five-letter word.")
      return
    }

    setMessage("")
    const nextGuesses = [...guesses, clean]
    const nextResults = [...results, evaluateGuess(clean, answer)]
    setGuesses(nextGuesses)
    setResults(nextResults)
    setGuess("")

    if (clean === answer) {
      setMessage("You solved it.")
    } else if (nextGuesses.length >= 6) {
      setMessage(`Out of tries. Word was ${answer}.`)
    }
  }

  const reset = () => {
    setAnswer(WORDS[Math.floor(Math.random() * WORDS.length)])
    setGuess("")
    setGuesses([])
    setResults([])
    setMessage("")
  }

  const cellClass = (state?: CellState) => {
    if (state === "correct") return "bg-emerald-500/35 border-emerald-300/40"
    if (state === "present") return "bg-amber-500/35 border-amber-300/40"
    if (state === "absent") return "bg-slate-600/35 border-slate-300/20"
    return "bg-white/10 border-white/20"
  }

  return (
    <div className="relative flex min-h-svh flex-col overflow-hidden bg-background">
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-20 left-[-5%] h-96 w-96 rounded-full bg-primary/30" />
        <div className="absolute top-40 right-[-10%] h-[30rem] w-[30rem] rounded-full bg-accent/20" />
      </div>

      <header className="relative z-10 mx-4 mt-2 lg:mx-8">
        <nav className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between px-4 md:px-8">
          <Link
            href="/games"
            className="glass-heading font-mono text-lg font-bold tracking-[0.08em]"
          >
            Back to Games
          </Link>
        </nav>
      </header>

      <main className="relative z-10 mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 px-4 py-6 md:px-8 md:py-8">
        <section className="glass-base spectacle-grid space-y-3 p-6 md:p-8">
          <p className="glass-surface glass-body w-fit px-3 py-1 font-mono text-[10px] tracking-[0.25em] uppercase">
            Instant Single-Device Games
          </p>
          <h1 className="glass-heading font-serif text-4xl leading-[0.95] tracking-tight md:text-6xl">
            Wordle
          </h1>
          <p className="glass-body font-mono text-sm">
            Guess the secret five-letter word in six tries.
          </p>
        </section>

        <section className="glass-base spectacle-grid space-y-4 p-5 md:p-7">
          <div className="space-y-2">
            {Array.from({ length: 6 }).map((_, rowIndex) => {
              const rowGuess = guesses[rowIndex] ?? ""
              const rowResult = results[rowIndex]
              return (
                <div key={`row-${rowIndex}`} className="grid grid-cols-5 gap-2">
                  {Array.from({ length: 5 }).map((__, colIndex) => (
                    <div
                      key={`cell-${rowIndex}-${colIndex}`}
                      className={`glass-surface flex h-12 items-center justify-center border font-mono text-lg font-semibold ${cellClass(rowResult?.[colIndex])}`}
                    >
                      {rowGuess[colIndex] ?? ""}
                    </div>
                  ))}
                </div>
              )
            })}
          </div>

          <div className="flex gap-2">
            <input
              value={guess}
              onChange={(event) => setGuess(event.target.value.toUpperCase())}
              maxLength={5}
              placeholder="ENTER WORD"
              className="glass-surface w-full px-3 py-2 font-mono text-xs tracking-[0.16em] uppercase outline-none"
              disabled={finished}
            />
            <button
              type="button"
              onClick={submit}
              disabled={finished}
              className="glass-surface px-4 py-2 font-mono text-xs tracking-[0.14em] uppercase disabled:opacity-60"
            >
              Guess
            </button>
            <button
              type="button"
              onClick={reset}
              className="glass-surface px-4 py-2 font-mono text-xs tracking-[0.14em] uppercase"
            >
              Reset
            </button>
          </div>

          {message ? (
            <p className="glass-body font-mono text-xs">{message}</p>
          ) : null}
          {won ? (
            <Link
              href="/victory?game=wordle"
              className="glass-surface inline-block border border-emerald-300/35 bg-emerald-500/20 px-4 py-2 font-mono text-xs tracking-[0.14em] uppercase"
            >
              Open Victory
            </Link>
          ) : null}
        </section>
      </main>
    </div>
  )
}
