import Link from "next/link"

import { gaymerPlan, type PlanStatus } from "@/lib/gaymer-plan"

const statusTone: Record<PlanStatus, string> = {
  implemented: "bg-emerald-400/20 text-emerald-100 border-emerald-300/40",
  planned: "bg-sky-400/20 text-sky-100 border-sky-300/40",
  experimental: "bg-amber-400/20 text-amber-100 border-amber-300/40",
}

function StatusChip({ status }: { status: PlanStatus }) {
  return (
    <span
      className={`rounded-full border px-2 py-1 font-mono text-[10px] tracking-[0.16em] uppercase ${statusTone[status]}`}
    >
      {status}
    </span>
  )
}

export default function PlanPage() {
  return (
    <div className="relative flex min-h-svh flex-col overflow-hidden bg-background">
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-20 left-[-5%] h-96 w-96 rounded-full bg-primary/30" />
        <div className="absolute top-40 right-[-10%] h-[30rem] w-[30rem] rounded-full bg-accent/20" />
        <div className="absolute bottom-0 left-1/4 h-[25rem] w-[25rem] rounded-full bg-secondary/25" />
      </div>

      <header className="relative z-10 mx-4 mt-2 lg:mx-8">
        <nav className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between px-4 md:px-8">
          <Link
            href="/"
            className="glass-heading font-mono text-lg font-bold tracking-[0.08em]"
          >
            Gamen&apos;t
          </Link>
          <Link
            href="/register"
            className="glass-surface px-4 py-2 font-mono text-xs tracking-[0.16em] uppercase"
          >
            Join Now
          </Link>
          <Link
            href="/games"
            className="glass-surface px-4 py-2 font-mono text-xs tracking-[0.16em] uppercase"
          >
            Play Games
          </Link>
        </nav>
      </header>

      <main className="relative z-10 mx-auto flex w-full max-w-7xl flex-1 flex-col gap-6 px-4 py-6 md:px-8 md:py-8">
        <section className="glass-base spectacle-grid space-y-4 p-6 md:p-8">
          <p className="glass-surface glass-body w-fit px-3 py-1 font-mono text-[10px] tracking-[0.25em] uppercase">
            Centralized Plan
          </p>
          <h1 className="glass-heading font-serif text-4xl leading-[0.95] tracking-tight md:text-6xl">
            {gaymerPlan.project.name}
          </h1>
          <p className="glass-body max-w-4xl font-mono text-sm md:text-base">
            {gaymerPlan.project.summary}
          </p>
        </section>

        <section className="grid gap-4 md:grid-cols-2">
          {gaymerPlan.project.differentiators.map((item) => (
            <article key={item} className="chaos-card p-5">
              <p className="glass-body font-mono text-xs tracking-[0.12em] uppercase">
                Differentiator
              </p>
              <p className="glass-heading mt-2 font-mono text-sm">{item}</p>
            </article>
          ))}
        </section>

        <section className="glass-base spectacle-grid space-y-5 p-6 md:p-8">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <h2 className="glass-heading font-serif text-3xl md:text-5xl">
              Eight-Game Universe
            </h2>
            <span className="glass-surface glass-body px-3 py-1 font-mono text-[10px] tracking-[0.2em] uppercase">
              Unified Through Hub + Economy
            </span>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {gaymerPlan.games.map((game) => (
              <article key={game.id} className="chaos-card space-y-3 p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="glass-heading font-mono text-base font-semibold tracking-[0.08em] uppercase">
                      {game.name}
                    </h3>
                    <p className="glass-body mt-1 font-mono text-xs">
                      {game.tagline}
                    </p>
                  </div>
                  <StatusChip status={game.status} />
                </div>
                <div className="glass-body space-y-1 font-mono text-xs">
                  <p>Players: {game.players}</p>
                  <p>Match: {game.matchLength}</p>
                  <p>Engine: {game.engine}</p>
                  <p>Networking: {game.networking}</p>
                </div>
                <p className="font-mono text-xs text-foreground/80">
                  Crazy feature: {game.crazyFeature}
                </p>
                <p className="font-mono text-xs text-foreground/80">
                  Feasibility: {game.feasibilityStrategy}
                </p>
              </article>
            ))}
          </div>
        </section>

        <section className="grid gap-4 lg:grid-cols-3">
          <article className="glass-base spectacle-grid space-y-3 p-5 lg:col-span-2">
            <h2 className="glass-heading font-serif text-3xl md:text-4xl">
              Meta-Layer Hub
            </h2>
            <ul className="space-y-2">
              {gaymerPlan.metaLayer.zones.map((zone) => (
                <li key={zone} className="glass-body font-mono text-xs">
                  {zone}
                </li>
              ))}
            </ul>
            <p className="glass-body pt-1 font-mono text-[11px] tracking-[0.16em] uppercase">
              Avatars and social systems
            </p>
            <ul className="space-y-2">
              {gaymerPlan.metaLayer.avatarPipeline.map((item) => (
                <li key={item} className="font-mono text-xs text-foreground/80">
                  {item}
                </li>
              ))}
              {gaymerPlan.metaLayer.socialSystems.map((item) => (
                <li key={item} className="font-mono text-xs text-foreground/80">
                  {item}
                </li>
              ))}
            </ul>
          </article>

          <article className="glass-base spectacle-grid space-y-3 p-5">
            <h3 className="glass-heading font-serif text-2xl">
              GaymerCoin Economy
            </h3>
            <p className="glass-body font-mono text-xs">
              Unified currency: {gaymerPlan.economy.currency}
            </p>
            <p className="font-mono text-[11px] tracking-[0.14em] text-foreground/75 uppercase">
              Earn
            </p>
            <ul className="space-y-1">
              {gaymerPlan.economy.earning.map((item) => (
                <li key={item} className="font-mono text-xs text-foreground/80">
                  {item}
                </li>
              ))}
            </ul>
            <p className="pt-2 font-mono text-[11px] tracking-[0.14em] text-foreground/75 uppercase">
              Spend
            </p>
            <ul className="space-y-1">
              {gaymerPlan.economy.spending.map((item) => (
                <li key={item} className="font-mono text-xs text-foreground/80">
                  {item}
                </li>
              ))}
            </ul>
          </article>
        </section>

        <section className="glass-base spectacle-grid space-y-4 p-6 md:p-8">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <h2 className="glass-heading font-serif text-3xl md:text-4xl">
              Build Phases
            </h2>
            <span className="glass-surface glass-body px-3 py-1 font-mono text-[10px] tracking-[0.18em] uppercase">
              60-week execution map
            </span>
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            {gaymerPlan.roadmap.map((phase) => (
              <article key={phase.id} className="chaos-card space-y-2 p-4">
                <div className="flex items-center justify-between gap-3">
                  <p className="glass-heading font-mono text-xs tracking-[0.14em] uppercase">
                    {phase.name}
                  </p>
                  <span className="glass-surface glass-body px-2 py-1 font-mono text-[10px] tracking-[0.14em] uppercase">
                    {phase.duration}
                  </span>
                </div>
                {phase.goals.map((goal) => (
                  <p key={goal} className="glass-body font-mono text-xs">
                    {goal}
                  </p>
                ))}
              </article>
            ))}
          </div>
        </section>

        <section className="glass-base spectacle-grid space-y-4 p-6 md:p-8">
          <h2 className="glass-heading font-serif text-3xl md:text-4xl">
            API Surface
          </h2>
          <div className="grid gap-3 md:grid-cols-2">
            {gaymerPlan.apiSurface.map((api) => (
              <article
                key={api.route}
                className="chaos-card flex items-center justify-between gap-3 p-4"
              >
                <div>
                  <p className="glass-heading font-mono text-xs">{api.route}</p>
                  <p className="glass-body mt-1 font-mono text-xs">
                    {api.purpose}
                  </p>
                </div>
                <span className="glass-surface glass-body px-2 py-1 font-mono text-[10px] tracking-[0.14em] uppercase">
                  {api.method}
                </span>
              </article>
            ))}
          </div>
        </section>
      </main>
    </div>
  )
}
