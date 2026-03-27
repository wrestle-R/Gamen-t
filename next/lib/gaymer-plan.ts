export type PlanStatus = "implemented" | "planned" | "experimental"

export interface GameBlueprint {
  id: string
  name: string
  tagline: string
  players: string
  matchLength: string
  engine: string
  networking: string
  crazyFeature: string
  feasibilityStrategy: string
  status: PlanStatus
}

export interface RoadmapPhase {
  id: string
  name: string
  duration: string
  goals: string[]
}

export interface ApiSurface {
  route: string
  method: "GET" | "POST"
  purpose: string
}

export const gaymerPlan = {
  project: {
    name: "Project Gaymer",
    summary:
      "A multiplayer gaming platform of 8 connected games powered by a shared 3D social hub, cross-game progression, and GaymerCoins.",
    differentiators: [
      "Persistent 3D arcade lobby instead of menu-driven game selection",
      "Cross-game economy with betting kiosks and wallet integrity controls",
      "AI-directed moments: G-Bot roasting and adaptive Gauntlet dungeon pacing",
      "Social-first multiplayer design with proximity voice and avatar identity",
    ],
  },
  architecture: {
    stack: [
      {
        layer: "Web App",
        tech: "Next.js App Router",
        reason: "SSR, streaming, API routes",
      },
      {
        layer: "Database",
        tech: "Supabase Postgres + Realtime",
        reason: "RLS and live sync",
      },
      {
        layer: "Cache/PubSub",
        tech: "Redis (Upstash)",
        reason: "Queues, sessions, matchmaking",
      },
      {
        layer: "3D",
        tech: "React Three Fiber + Drei",
        reason: "Lobby rendering and interactions",
      },
      { layer: "2D", tech: "Phaser 3 / PixiJS", reason: "Fast game rendering" },
      {
        layer: "Realtime",
        tech: "Socket.io + Node servers",
        reason: "Authoritative multiplayer state",
      },
      {
        layer: "Low-latency P2P",
        tech: "WebRTC DataChannels",
        reason: "Rollback-ready input exchange",
      },
      {
        layer: "Audio/Video",
        tech: "LiveKit",
        reason: "Spatial voice and scalable SFU",
      },
      {
        layer: "AI/ML",
        tech: "Gemini + TensorFlow/MediaPipe",
        reason: "Commentary, stress meter, mutator generation",
      },
    ],
    deployment: [
      "Cloudflare edge for static assets and media delivery",
      "Next.js app tier for web shell and APIs",
      "Dedicated game server tier for authoritative simulation",
      "Supabase + Redis + analytics as data and observability core",
    ],
    security: [
      "Server-authoritative outcomes and input validation",
      "Escrow-style betting and ACID transaction guarantees",
      "RLS protections for wallet, bets, and social data",
      "Privacy-first client-side webcam analysis for stress features",
    ],
  },
  games: [
    {
      id: "neon-drift",
      name: "Neon Drift",
      tagline: "Cyberpunk racing with destructible track zones",
      players: "2-8",
      matchLength: "3-5 min",
      engine: "R3F + Rapier",
      networking: "Server authority + prediction/reconciliation",
      crazyFeature: "Core Charges deform race flow",
      feasibilityStrategy:
        "Prefab zone-state mesh swap instead of runtime mesh deformation",
      status: "planned",
    },
    {
      id: "blade-pixel",
      name: "Blade & Pixel",
      tagline: "2.5D platform fighter with rollback netcode",
      players: "2-4",
      matchLength: "3 stocks / 3 min",
      engine: "Phaser 3",
      networking: "GGPO-style rollback via WebRTC",
      crazyFeature: "Live expression-driven character face overlays",
      feasibilityStrategy:
        "500ms Web Worker sampling to protect 60fps combat loop",
      status: "planned",
    },
    {
      id: "mind-collapse",
      name: "Mind Collapse",
      tagline: "Puzzle attack with adrenaline scaling",
      players: "2 or 4",
      matchLength: "3-7 min",
      engine: "Canvas 2D",
      networking: "Realtime state sync",
      crazyFeature: "Adrenaline spikes increase risk-reward pressure",
      feasibilityStrategy:
        "APM-first meter with optional Bluetooth heart-rate mode",
      status: "planned",
    },
    {
      id: "galactic-siege",
      name: "Galactic Siege",
      tagline: "Asymmetric co-op bullet hell",
      players: "4 (3 pilots + 1 commander)",
      matchLength: "15-30 min",
      engine: "PixiJS",
      networking: "Deterministic lockstep",
      crazyFeature: "Mobile commander draws shields and calls strikes",
      feasibilityStrategy:
        "Seed/event replication instead of syncing thousands of bullets",
      status: "planned",
    },
    {
      id: "truth-dare-unleashed",
      name: "Truth or Dare: Unleashed",
      tagline: "Webcam party mode with AI prompts",
      players: "4-8",
      matchLength: "5-10 min rounds",
      engine: "React + LiveKit",
      networking: "Realtime room sync",
      crazyFeature: "Suspicion meter during truth prompts",
      feasibilityStrategy:
        "Stress meter framing with client-side analysis only",
      status: "experimental",
    },
    {
      id: "card-jutsu-pro",
      name: "Card-Jutsu Pro",
      tagline: "Strategic TCG with wager modes",
      players: "2",
      matchLength: "10-20 min",
      engine: "React + Framer Motion",
      networking: "Server-authoritative turns",
      crazyFeature: "Deathmatch card wager protocol",
      feasibilityStrategy:
        "Escrow lock + atomic ownership transfer + reconnect timeout",
      status: "planned",
    },
    {
      id: "deceit",
      name: "Deceit",
      tagline: "Proximity horror social deduction",
      players: "8",
      matchLength: "10-15 min",
      engine: "Phaser 3 + LiveKit",
      networking: "Server-tracked coordinates + spatial mixing",
      crazyFeature: "Death echo from victim's final audio",
      feasibilityStrategy:
        "1.5s buffered clip playback with distance attenuation and reverb",
      status: "planned",
    },
    {
      id: "the-gauntlet",
      name: "The Gauntlet",
      tagline: "Roguelite co-op directed by AI mutators",
      players: "1-4",
      matchLength: "20-60 min",
      engine: "Phaser 3",
      networking: "Co-op room sync",
      crazyFeature: "Adaptive dungeon director",
      feasibilityStrategy:
        "Pre-authored room chunks guided by low-latency AI mutator matrices",
      status: "experimental",
    },
  ] satisfies GameBlueprint[],
  roadmap: [
    {
      id: "phase-1",
      name: "Foundation",
      duration: "Weeks 1-8",
      goals: [
        "Auth, profile, and wallet primitives",
        "Database schema and transaction ledger",
        "Core app shell and baseline observability",
      ],
    },
    {
      id: "phase-2",
      name: "3D Hub",
      duration: "Weeks 9-16",
      goals: [
        "R3F lobby with cabinet interaction",
        "Avatar pipeline and movement",
        "Proximity voice in lobby zones",
      ],
    },
    {
      id: "phase-3",
      name: "First Competitive Loop",
      duration: "Weeks 17-28",
      goals: [
        "Card-Jutsu Pro launch",
        "Mind Collapse launch",
        "Matchmaking and basic rank progression",
      ],
    },
    {
      id: "phase-4",
      name: "High Fidelity Multiplayer",
      duration: "Weeks 29-44",
      goals: [
        "Neon Drift physics online",
        "Deceit deduction loop and spatial audio",
        "Spectator betting and payout automation",
      ],
    },
    {
      id: "phase-5",
      name: "AI + Hardcore Networking",
      duration: "Weeks 45-56",
      goals: [
        "Gauntlet AI director",
        "Blade & Pixel rollback stack",
        "G-Bot commentary and final game rollouts",
      ],
    },
    {
      id: "phase-6",
      name: "Launch Readiness",
      duration: "Weeks 57-60",
      goals: [
        "Load and reliability testing",
        "Security and abuse audits",
        "Beta polish and go-live checklist",
      ],
    },
  ] satisfies RoadmapPhase[],
  successMetrics: [
    { metric: "Daily Active Users", target: "10,000" },
    { metric: "Concurrent Players", target: "1,000" },
    { metric: "Average Session", target: "25 minutes" },
    { metric: "Day 7 Retention", target: "25%" },
    { metric: "Day 30 Retention", target: "10%" },
    { metric: "Games per User per Day", target: "3" },
  ],
  metaLayer: {
    zones: [
      "Arcade cabinet wing for all 8 games",
      "Betting kiosks with live match odds",
      "Leaderboard hall and social lounge",
      "G-Bot hologram stage for global commentary",
    ],
    avatarPipeline: [
      "ReadyPlayerMe selfie-to-GLTF flow",
      "CDN caching for generated avatar assets",
      "LOD rendering for stable lobby framerate",
    ],
    socialSystems: [
      "LiveKit proximity voice by position",
      "Cross-game friend graph and room invites",
      "Spectator presence in active match channels",
    ],
  },
  economy: {
    currency: "GaymerCoins",
    earning: [
      "Game wins and placement",
      "Daily and weekly objectives",
      "Achievement unlock rewards",
    ],
    spending: [
      "Card packs and cosmetics",
      "Tournament entries",
      "Live match betting",
    ],
    safeguards: [
      "Escrow lock for wagers",
      "Immutable transaction ledger",
      "Match-result-triggered payout automation",
    ],
  },
  apiSurface: [
    {
      route: "/api/health",
      method: "GET",
      purpose: "Service status and timestamp",
    },
    {
      route: "/api/plan",
      method: "GET",
      purpose: "Centralized project summary",
    },
    { route: "/api/games", method: "GET", purpose: "All game blueprints" },
    {
      route: "/api/games/[id]",
      method: "GET",
      purpose: "Single game specification",
    },
    {
      route: "/api/hub",
      method: "GET",
      purpose: "Meta-layer zone and social data",
    },
    { route: "/api/economy", method: "GET", purpose: "Coin flow and controls" },
    {
      route: "/api/security",
      method: "GET",
      purpose: "Security and anti-cheat policy",
    },
    {
      route: "/api/auth/simple-signup",
      method: "POST",
      purpose: "Simple account bootstrap via Supabase admin API",
    },
  ] satisfies ApiSurface[],
} as const

export const gameById = Object.fromEntries(
  gaymerPlan.games.map((game) => [game.id, game])
) as Record<string, (typeof gaymerPlan.games)[number]>
