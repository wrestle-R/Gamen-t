import { findGame } from "../next/lib/game-catalog";

const localHosts = new Set(["localhost", "127.0.0.1", "10.0.2.2", "[::1]"]);

export type GameScreen = { title: string; path: string };

export function configuredOrigin(value: string) {
  try {
    const url = new URL(value);
    if (
      (url.protocol !== "https:" &&
        (url.protocol !== "http:" || !localHosts.has(url.hostname))) ||
      url.username ||
      url.password ||
      url.pathname !== "/" ||
      url.search ||
      url.hash
    )
      return null;

    return url.origin;
  } catch {
    return null;
  }
}

type InviteResult =
  | { screen: GameScreen; error?: never }
  | { screen?: never; error: string };

export function validateInvite(
  value: string,
  gameOrigin: string | null,
  allowExpoLink = false,
): InviteResult {
  if (!gameOrigin)
    return { error: "Check the server URL in the mobile app’s settings file." };
  if (!value.trim()) return { error: "Paste a room invite link first." };

  try {
    const url = new URL(value.trim());
    const origin = new URL(gameOrigin);
    if (url.username || url.password)
      return { error: "Paste a room invite link from this Gamen’t server." };

    let pathname = url.pathname;
    if (url.protocol === "gament:") {
      if (url.hostname === "games" && !url.port) pathname = `/games${pathname}`;
      else if (url.host)
        return { error: "Paste a room invite link from this Gamen’t server." };
    } else if (
      url.protocol === "exp:" &&
      allowExpoLink &&
      localHosts.has(url.hostname)
    ) {
      if (!pathname.startsWith("/--/"))
        return { error: "Paste a room invite link from this Gamen’t server." };
      pathname = pathname.slice("/--".length);
    } else {
      const sameLocalServer =
        url.port === origin.port &&
        url.protocol === origin.protocol &&
        localHosts.has(url.hostname) &&
        localHosts.has(origin.hostname);
      if (
        !["http:", "https:"].includes(url.protocol) ||
        (url.origin !== origin.origin && !sameLocalServer)
      )
        return { error: "Paste a room invite link from this Gamen’t server." };
    }

    const [, gameId] = /^\/games\/([a-z-]+)\/?$/.exec(pathname) ?? [];
    const game = gameId && findGame(gameId);
    const room = url.searchParams.get("room")?.trim().toUpperCase();
    if (!game) return { error: "This link doesn’t point to a Gamen’t game." };
    if (game.mode !== "multiplayer")
      return { error: "This game is solo and doesn’t use room invites." };
    if (!room || !/^[A-Z0-9]{6}$/.test(room))
      return { error: "The invite needs a six-character room code." };

    return { screen: { title: game.name, path: `${game.route}?room=${room}` } };
  } catch {
    return { error: "Paste a room invite link from this Gamen’t server." };
  }
}

export function parseInvite(
  value: string,
  gameOrigin: string | null,
  allowExpoLink = false,
) {
  return validateInvite(value, gameOrigin, allowExpoLink).screen ?? null;
}
