import Link from "next/link"
import { useState, type ReactNode } from "react"

import type { DemoGameId } from "@/lib/multiplayer/client"

import { RoomEntry } from "./RoomLaunchControls"

type GameShellProps = {
  gameId: DemoGameId
  title: string
  subtitle: string
  roomCode: string
  userName?: string
  loading?: boolean
  error?: string
  actionError?: string
  joined?: boolean
  retry?: () => void
  children: ReactNode
}

export function GameShell({
  gameId,
  title,
  subtitle,
  roomCode,
  userName,
  loading,
  error,
  actionError,
  joined,
  retry,
  children,
}: GameShellProps) {
  const [inviteStatus, setInviteStatus] = useState("")
  const [inviteUrl, setInviteUrl] = useState("")

  async function copyInvite() {
    const url = new URL(`/games/${gameId}`, window.location.origin)
    url.searchParams.set("room", roomCode)
    if (url.hostname === "10.0.2.2" && document.documentElement.dataset.gamentNative === "true") {
      url.hostname = "127.0.0.1"
    }

    try {
      await navigator.clipboard.writeText(url.href)
      setInviteStatus("Invite link copied.")
    } catch {
      setInviteUrl(url.href)
      setInviteStatus("Select and copy the invite link below.")
    }
  }

  return (
    <div className="relative flex min-h-svh flex-col overflow-hidden bg-background">
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-20 left-[-5%] h-96 w-96 rounded-full bg-primary/18" />
        <div className="absolute top-40 right-[-10%] h-[30rem] w-[30rem] rounded-full bg-accent/10" />
        <div className="absolute bottom-0 left-1/3 h-64 w-64 rounded-full bg-rose-500/12" />
      </div>

      <header className="relative z-10 mx-4 mt-2 lg:mx-8">
        <nav className="mx-auto flex min-h-16 w-full max-w-7xl flex-wrap items-center justify-between gap-2 py-2 sm:px-4 md:px-8">
          <Link
            data-native-hide
            href="/games"
            className="glass-heading font-mono text-lg font-bold tracking-[0.08em]"
          >
            Back to Games
          </Link>
          {roomCode && (
            <p className="glass-surface px-3 py-1 font-mono text-[10px] tracking-[0.18em] uppercase">
              Room {roomCode}
            </p>
          )}
        </nav>
      </header>

      <main className="relative z-10 mx-auto flex w-full max-w-5xl flex-1 flex-col gap-4 px-4 py-6 md:px-8 md:py-8">
        <section className="glass-base spectacle-grid space-y-3 p-6 md:p-8">
          <h1 className="glass-heading font-serif text-4xl leading-none md:text-6xl">
            {title}
          </h1>
          <p className="glass-body font-mono text-xs tracking-[0.14em] uppercase">
            {subtitle}
          </p>
          {joined && (
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={copyInvite}
                className="glass-surface glass-action min-h-11 px-4 py-2 font-mono text-xs tracking-[0.14em] uppercase"
              >
                Copy Invite Link
              </button>
              <p className="glass-body font-mono text-xs">
                Playing as {userName ?? "guest"}
              </p>
            </div>
          )}
          {inviteStatus && (
            <p role="status" className="glass-body font-mono text-xs">
              {inviteStatus}
            </p>
          )}
          {inviteUrl && (
            <input
              readOnly
              value={inviteUrl}
              aria-label="Invite link"
              onFocus={(event) => event.target.select()}
              className="glass-surface w-full px-3 py-2 font-mono text-xs"
            />
          )}
          {loading ? (
            <p role="status" className="glass-body font-mono text-xs">
              Joining room…
            </p>
          ) : null}
          {error ? (
            <p role="alert" className="glass-error font-mono text-xs">
              {error}
            </p>
          ) : null}
          {retry && (
            <button
              type="button"
              onClick={retry}
              className="glass-surface min-h-11 px-4 py-2 font-mono text-xs"
            >
              Retry connection
            </button>
          )}
          {(!roomCode || (!joined && !loading && error)) && (
            <RoomEntry gameId={gameId} gameName={title} />
          )}
        </section>

        {joined && children}
        {actionError && (
          <p
            role="alert"
            className="glass-error sticky bottom-3 z-10 font-mono text-sm"
          >
            {actionError}
          </p>
        )}
      </main>
    </div>
  )
}
