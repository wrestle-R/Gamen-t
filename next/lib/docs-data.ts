import { gameCatalog } from "@/lib/game-catalog"

export const docsCatalog = {
  multiplayer: gameCatalog.filter((game) => game.mode === "multiplayer"),
  singleDevice: gameCatalog.filter((game) => game.mode === "single-device"),
} as const
