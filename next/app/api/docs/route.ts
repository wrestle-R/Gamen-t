import { NextResponse } from "next/server"

import { docsCatalog } from "@/lib/docs-data"

export async function GET() {
  return NextResponse.json({
    docs: {
      multiplayer: docsCatalog.multiplayer,
      singleDevice: docsCatalog.singleDevice,
    },
  })
}
