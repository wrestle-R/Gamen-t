"use client"

import Link from "next/link"
import { useRef, useState } from "react"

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

  const input = useRef<HTMLInputElement>(null)
  const won = guesses.includes(answer)
  const finished = won || guesses.length >= 6

  const submit = () => {
    const clean = guess.trim().toUpperCase()
    if (finished) return
    if (!/^[A-Z]{5}$/.test(clean)) {
      setMessage("Enter a five-letter word.")
      return
    }

    if (guesses.includes(clean)) {
      setMessage("You already tried that word.")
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
    const otherWords = WORDS.filter((word) => word !== answer)
    setAnswer(otherWords[Math.floor(Math.random() * otherWords.length)])
    requestAnimationFrame(() => input.current?.focus())
    setGuess("")
    setGuesses([])
    setResults([])
    setMessage("")
  }

  return (
    <div className="relative flex min-h-svh flex-col overflow-hidden bg-background">
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-20 left-[-5%] h-96 w-96 rounded-full bg-primary/30" />
        <div className="absolute top-40 right-[-10%] h-[30rem] w-[30rem] rounded-full bg-accent/20" />
      </div>

      <header data-native-hide className="relative z-10 mx-4 mt-2 lg:mx-8">
        <nav className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between px-4 md:px-8">
          <Link
            href="/games"
            className="glass-heading font-mono text-lg font-bold tracking-[0.08em]"
          >
            Back to Games
          </Link>
        </nav>
      </header>

      <main
        data-native-game-content
        className="relative z-10 mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 px-4 py-6 md:px-8 md:py-8"
      >
        <section
          data-native-game-intro
          className="glass-base spectacle-grid space-y-3 p-6 md:p-8"
        >
          <p
            data-native-hide
            className="glass-surface glass-body w-fit px-3 py-1 font-mono text-[10px] tracking-[0.25em] uppercase"
          >
            Instant Single-Device Games
          </p>
          <h1
            data-native-hide
            className="glass-heading font-serif text-4xl leading-[0.95] tracking-tight md:text-6xl"
          >
            Wordle
          </h1>
          <p className="glass-body font-mono text-sm">
            Guess the secret five-letter word in six tries.
          </p>
        </section>

        <section
          data-wordle-panel
          className="glass-base spectacle-grid space-y-4 p-5 md:p-7"
        >
          <div data-wordle-grid className="mx-auto max-w-xs space-y-2">
            {Array.from({ length: 6 }).map((_, rowIndex) => {
              const rowGuess = guesses[rowIndex] ?? ""
              const rowResult = results[rowIndex]
              return (
                <div key={`row-${rowIndex}`} className="grid grid-cols-5 gap-2">
                  {Array.from({ length: 5 }).map((__, colIndex) => (
                    <div
                      key={`cell-${rowIndex}-${colIndex}`}
                      data-result={rowResult?.[colIndex]}
                      className="glass-surface puzzle-tile relative flex aspect-square items-center justify-center font-mono text-lg font-semibold"
                    >
                      {rowGuess[colIndex] ?? ""}
                      {rowResult && (
                        <>
                          <span className="sr-only">
                            , {rowResult[colIndex]}
                          </span>
                          <span
                            aria-hidden="true"
                            className="absolute right-1 bottom-0.5 text-[10px]"
                          >
                            {
                              { correct: "✓", present: "↔", absent: "–" }[
                                rowResult[colIndex]
                              ]
                            }
                          </span>
                        </>
                      )}
                    </div>
                  ))}
                </div>
              )
            })}
          </div>

          <p className="glass-body text-center font-mono text-xs">
            ✓ Correct spot / ↔ Different spot / – Absent
          </p>
          {message ? (
            <p role="status" className="glass-body font-mono text-xs">
              {message}
            </p>
          ) : null}
          <form
            data-wordle-guess
            onSubmit={(event) => {
              event.preventDefault()
              submit()
            }}
            className="flex flex-wrap gap-2"
          >
            <input
              ref={input}
              aria-label="Five-letter guess"
              autoCapitalize="characters"
              autoComplete="off"
              autoCorrect="off"
              enterKeyHint="go"
              spellCheck={false}
              value={guess}
              onChange={(event) => setGuess(event.target.value.toUpperCase())}
              maxLength={5}
              placeholder="Enter word"
              className="glass-surface min-h-11 w-full px-3 py-2 font-mono text-base tracking-wider uppercase sm:w-auto sm:min-w-24 sm:flex-1"
              disabled={finished}
            />
            <button
              type="submit"
              disabled={finished}
              className="glass-surface glass-action min-h-11 flex-1 px-4 py-2 font-mono text-xs tracking-[0.14em] uppercase disabled:opacity-80 sm:flex-none"
            >
              Guess
            </button>
            <button
              type="button"
              onClick={reset}
              className="glass-surface min-h-11 flex-1 px-4 py-2 font-mono text-xs tracking-[0.14em] uppercase sm:flex-none"
            >
              Reset
            </button>
          </form>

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
