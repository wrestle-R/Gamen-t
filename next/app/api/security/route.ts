import { NextResponse } from "next/server"

import { gaymerPlan } from "@/lib/gaymer-plan"

export async function GET() {
  return NextResponse.json({
    security: gaymerPlan.architecture.security,
  })
}
