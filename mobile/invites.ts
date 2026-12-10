import { findGame } from "../next/lib/game-catalog"

const localHosts = new Set(["localhost", "127.0.0.1", "10.0.2.2", "[::1]"])

export type GameScreen = { title: string; path: string }

export function configuredOrigin(value: string) {
  try {
    const url = new URL(value)
    if (
      !["http:", "https:"].includes(url.protocol) ||
      url.username || url.password || url.pathname !== "/" || url.search || url.hash
    ) return null

    return url.origin
  } catch {
    return null
  }
}

export function parseInvite(value: string, gameOrigin: string | null, allowExpoLink = false): GameScreen | null {
  if (!gameOrigin) return null

  try {
    const url = new URL(value.trim())
    const origin = new URL(gameOrigin)
    if (url.username || url.password) return null

    let pathname = url.pathname
    if (url.protocol === "gament:") {
      if (url.hostname === "games" && !url.port) pathname = `/games${pathname}`
      else if (url.host) return null
    } else if (url.protocol === "exp:" && allowExpoLink && localHosts.has(url.hostname)) {
      if (!pathname.startsWith("/--/")) return null
      pathname = pathname.slice("/--".length)
    } else {
      const sameLocalServer = url.port === origin.port && url.protocol === origin.protocol
        && localHosts.has(url.hostname) && localHosts.has(origin.hostname)
      if (!["http:", "https:"].includes(url.protocol) || (url.origin !== origin.origin && !sameLocalServer)) return null
    }

    const [, gameId] = /^\/games\/([a-z-]+)\/?$/.exec(pathname) ?? []
    const game = gameId && findGame(gameId)
    const room = url.searchParams.get("room")?.trim().toUpperCase()
    if (!game || game.mode !== "multiplayer" || !room || !/^[A-Z0-9]{6}$/.test(room)) return null

    return { title: game.name, path: `${game.route}?room=${room}` }
  } catch {
    return null
  }
}
