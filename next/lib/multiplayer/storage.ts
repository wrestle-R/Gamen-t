import postgres from "postgres"

import type { GameId, Room } from "./store"

const server = globalThis as typeof globalThis & {
  __gaymerRooms?: Map<string, Room>
}
const localRooms = (server.__gaymerRooms ??= new Map())
const databaseUrl = process.env.POSTGRES_URL
const sql = databaseUrl
  ? postgres(databaseUrl, {
      max: 2,
      prepare: false,
      idle_timeout: 15,
      connect_timeout: 5,
      ssl: "verify-full",
    })
  : null

let schema: Promise<unknown> | undefined

export async function withRoomState<T>(
  gameId: GameId,
  run: (rooms: Map<string, Room>) => T
): Promise<T> {
  if (!sql) {
    if (process.env.VERCEL_ENV === "production")
      throw new Error("Room database unavailable")
    return run(localRooms)
  }

  // Serialize schema setup across cold starts.
  schema ??= sql
    .begin(async (tx) => {
      await tx`select pg_advisory_xact_lock(437219)`
      await tx`
      create table if not exists gament_room_state (
        game_id text primary key,
        version integer not null,
        rooms jsonb not null
      )
    `
    })
    .catch((error: unknown) => {
      schema = undefined
      throw error
    })
  await schema

  for (let attempt = 0; attempt < 5; attempt++) {
    const [saved] = await sql<{ version: number; rooms: Room[] | string }[]>`
      select version, rooms from gament_room_state where game_id = ${gameId}
    `
    // Read rows written by the first deployment, which encoded JSON as a string.
    const stored: Room[] =
      typeof saved?.rooms === "string"
        ? JSON.parse(saved.rooms)
        : (saved?.rooms ?? [])
    const before = JSON.stringify(stored)
    const rooms = new Map(
      stored.map((room) => [`${room.gameId}:${room.code}`, room])
    )
    const result = run(rooms)
    const after = JSON.stringify([...rooms.values()])
    if (after === before && typeof saved?.rooms !== "string") return result

    const committed = saved
      ? await sql`
          update gament_room_state
          set rooms = ${after}::text::jsonb, version = version + 1
          where game_id = ${gameId} and version = ${saved.version}
          returning version
        `
      : await sql`
          insert into gament_room_state (game_id, version, rooms)
          values (${gameId}, 1, ${after}::text::jsonb)
          on conflict (game_id) do nothing
          returning version
        `
    if (committed.length) return result
  }

  throw new Error("Room changed during the request")
}
