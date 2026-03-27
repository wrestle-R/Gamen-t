import { NextResponse } from "next/server"

import { gaymerPlan } from "@/lib/gaymer-plan"

export async function GET() {
  return NextResponse.json({
    project: gaymerPlan.project,
    differentiators: gaymerPlan.project.differentiators,
    summary: gaymerPlan.project.summary,
  })
}
