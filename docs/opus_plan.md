# 🎮 PROJECT GAYMER: THE OPUS MASTER PLAN 🎮
**Format:** Comprehensive Feature Specification with Technical Depth & Feasibility Analysis

This document synthesizes the ambitious vision of the Gemini Plan with the grounded engineering approach of the GPT Plan, then elevates both with deeper feature specifications, expanded mechanics, accessibility considerations, monetization strategy, and a realistic implementation roadmap.

---

## 📋 EXECUTIVE SUMMARY

**Project Gaymer** is a multiplayer gaming platform featuring 8 distinct games connected through a persistent 3D social hub. Players earn and wager "GaymerCoins" across all experiences while building social connections via proximity voice chat, AI-powered interactions, and cross-game progression.

**Key Differentiators:**
- Unified 3D lobby with seamless game transitions
- AI-powered dynamic experiences (spectator roasting, adaptive difficulty)
- Innovative "crazy" mechanics grounded in feasible engineering
- Social-first design with proximity audio and avatars
- Cross-game economy and progression systems

---

## 🏗️ GLOBAL ARCHITECTURE & INFRASTRUCTURE

### Core Tech Stack
| Layer | Technology | Justification |
|-------|------------|---------------|
| **Meta-Framework** | Next.js 14+ (App Router) | SSR, API routes, middleware auth, streaming |
| **Database** | Supabase (Postgres + Realtime) | RLS security, realtime subscriptions, edge functions |
| **Cache/Pub-Sub** | Redis (Upstash) | Session management, leaderboards, matchmaking queues |
| **3D Rendering** | React Three Fiber + Drei | Declarative 3D, ecosystem maturity, React integration |
| **2D Rendering** | Phaser 3 / PixiJS | High-performance canvas/WebGL for 2D games |
| **Real-time State** | Socket.io + Node.js | Authoritative game servers, room management |
| **P2P Low-Latency** | WebRTC DataChannels | Sub-frame input sharing for fighting games |
| **Audio/Video** | LiveKit (Self-hosted or Cloud) | Scalable SFU, spatial audio API, recording |
| **AI/ML** | Google Gemini API + TensorFlow.js | Server-side generation, client-side inference |
| **CDN/Storage** | Cloudflare R2 + Workers | Avatar caching, asset delivery, edge compute |
| **Monitoring** | Sentry + Grafana + Prometheus | Error tracking, performance metrics, alerting |

### Deployment Architecture
```
┌─────────────────────────────────────────────────────────────────┐
│                        CLOUDFLARE EDGE                          │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐             │
│  │ Static CDN  │  │   Workers   │  │   R2 Bucket │             │
│  │ (Assets)    │  │ (Edge Auth) │  │  (Avatars)  │             │
│  └─────────────┘  └─────────────┘  └─────────────┘             │
└─────────────────────────────────────────────────────────────────┘
                              │
┌─────────────────────────────────────────────────────────────────┐
│                      APPLICATION TIER                           │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐             │
│  │  Next.js    │  │  Game       │  │  LiveKit    │             │
│  │  (Vercel)   │  │  Servers    │  │  SFU        │             │
│  │             │  │  (Fly.io)   │  │  (Cluster)  │             │
│  └─────────────┘  └─────────────┘  └─────────────┘             │
└─────────────────────────────────────────────────────────────────┘
                              │
┌─────────────────────────────────────────────────────────────────┐
│                        DATA TIER                                │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐             │
│  │  Supabase   │  │   Redis     │  │  Analytics  │             │
│  │  (Postgres) │  │  (Upstash)  │  │  (Posthog)  │             │
│  └─────────────┘  └─────────────┘  └─────────────┘             │
└─────────────────────────────────────────────────────────────────┘
```

### Database Schema (Core Tables)
```sql
-- Users & Authentication
users (
  id UUID PRIMARY KEY,
  display_name TEXT NOT NULL,
  avatar_url TEXT,
  avatar_gltf_url TEXT,  -- ReadyPlayerMe model
  created_at TIMESTAMPTZ DEFAULT NOW(),
  last_seen_at TIMESTAMPTZ,
  is_banned BOOLEAN DEFAULT FALSE
);

-- Economy
wallets (
  user_id UUID PRIMARY KEY REFERENCES users(id),
  gaymer_coins INTEGER DEFAULT 1000,
  lifetime_earned INTEGER DEFAULT 0,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

transactions (
  id UUID PRIMARY KEY,
  user_id UUID REFERENCES users(id),
  amount INTEGER NOT NULL,
  type TEXT CHECK (type IN ('game_win', 'game_loss', 'bet_win', 'bet_loss', 'purchase', 'daily_bonus', 'achievement')),
  game_id TEXT,
  match_id UUID,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Betting System
active_bets (
  id UUID PRIMARY KEY,
  bettor_id UUID REFERENCES users(id),
  match_id UUID NOT NULL,
  game_id TEXT NOT NULL,
  predicted_winner_id UUID,
  amount INTEGER NOT NULL,
  status TEXT DEFAULT 'pending',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Cross-Game Progression
player_stats (
  user_id UUID REFERENCES users(id),
  game_id TEXT NOT NULL,
  elo_rating INTEGER DEFAULT 1000,
  games_played INTEGER DEFAULT 0,
  games_won INTEGER DEFAULT 0,
  time_played_seconds INTEGER DEFAULT 0,
  PRIMARY KEY (user_id, game_id)
);

achievements (
  id UUID PRIMARY KEY,
  user_id UUID REFERENCES users(id),
  achievement_key TEXT NOT NULL,
  unlocked_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (user_id, achievement_key)
);

-- Social Features
friendships (
  user_a UUID REFERENCES users(id),
  user_b UUID REFERENCES users(id),
  status TEXT DEFAULT 'pending',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  PRIMARY KEY (user_a, user_b)
);
```

---

## 🌐 THE META-LAYER: 3D Social Hub

### Core Experience
The 3D lobby is a retro-futuristic arcade where players physically navigate to game cabinets, betting kiosks, and social areas. This isn't a menu—it's a place.

### Technical Implementation

**Avatar System:**
- **Source:** ReadyPlayerMe SDK integration
- **Generation Flow:** Selfie → RPM API → GLTF model → CDN cache
- **Optimization:** LOD (Level of Detail) system—full model when close, simplified at distance
- **Animations:** Mixamo-rigged idle, walk, emotes library (15 standard emotes)
- **Performance Target:** 50 concurrent avatars at 60fps on mid-tier hardware

**3D Environment:**
```typescript
// Lobby structure using R3F
<Canvas>
  <Environment preset="night" />
  <Suspense fallback={<LoadingRoom />}>
    {/* Interactive Zones */}
    <ArcadeCabinet game="neon-drift" position={[0, 0, -10]} />
    <ArcadeCabinet game="blade-pixel" position={[5, 0, -10]} />
    <ArcadeCabinet game="mind-collapse" position={[-5, 0, -10]} />
    {/* ... 5 more game cabinets */}
    
    {/* Social Areas */}
    <BettingKiosk position={[10, 0, 0]} />
    <Lounge position={[-10, 0, 0]} />
    <Leaderboard3D position={[0, 0, 10]} />
    
    {/* Players */}
    {players.map(p => <PlayerAvatar key={p.id} {...p} />)}
    
    {/* G-Bot AI */}
    <GBotHologram position={[0, 3, 0]} />
  </Suspense>
</Canvas>
```

**Proximity Voice Chat (LiveKit Integration):**
```typescript
// Spatial audio configuration
const AUDIO_CONFIG = {
  maxDistance: 15,        // Units in 3D space
  rolloffFactor: 1.2,     // How quickly volume drops
  directionalCone: {
    innerAngle: 120,      // Full volume cone
    outerAngle: 360,      // Attenuated outside
    outerGain: 0.3        // Volume at max attenuation
  }
};

// Update audio positions every frame
useFrame(() => {
  participants.forEach(p => {
    const distance = localPlayer.position.distanceTo(p.position);
    p.audioTrack.setVolume(calculateVolume(distance));
    p.audioTrack.setSpatialPosition(p.position);
  });
});
```

### G-Bot: The AI Spectator

**Concept:** A holographic AI character that watches all matches and delivers savage commentary on spectacular plays, embarrassing losses, and notable moments.

**Implementation:**
1. **Event Collection:** Game servers emit significant events (comeback_win, choke_loss, perfect_round, etc.)
2. **Context Building:** Events queued with player names, game context, stats
3. **Gemini Prompt:**
```
You are G-Bot, a brutally honest AI spectator in a gaming arcade. 
Generate a single sentence roast/commentary for this event:

Event: {player_name} was at 95% match completion in Neon Drift 
and crashed into their own Core Charge explosion, losing 1st place.
Player's current losing streak: 3 games

Rules:
- Maximum 15 words
- Be savage but not hateful
- Reference the specific failure
- Use gaming/internet humor
```
4. **Delivery:** Text appears in global chat + optional TTS via Web Speech API
5. **Rate Limiting:** Max 1 G-Bot message per 30 seconds to avoid spam

**Fallback:** Pre-written roast templates for common scenarios if API fails

### Betting Kiosks

**User Flow:**
1. Walk to kiosk → View live matches across all games
2. Select match → See current odds (calculated from player ELO difference)
3. Place bet → Coins locked in `active_bets` table
4. Watch match (optional spectator mode) → Result triggers payout

**Odds Calculation:**
```typescript
function calculateOdds(player1Elo: number, player2Elo: number) {
  const eloDiff = player1Elo - player2Elo;
  const expectedWinRate = 1 / (1 + Math.pow(10, -eloDiff / 400));
  
  // Convert to betting odds (house takes 5%)
  const player1Odds = (0.95 / expectedWinRate).toFixed(2);
  const player2Odds = (0.95 / (1 - expectedWinRate)).toFixed(2);
  
  return { player1Odds, player2Odds };
}
```

**Security:** Row-Level Security ensures users can only modify their own bets. Payouts handled by Supabase Edge Function triggered on match completion.

---

## 🎮 GAME 1: NEON DRIFT
*Cyberpunk Physics Racing with Track Destruction*

### Game Overview
| Aspect | Specification |
|--------|---------------|
| Players | 2-8 per race |
| Match Length | 3 laps, ~3-5 minutes |
| View | Top-down with dynamic camera zoom |
| Physics | Rapier WASM engine |
| Networking | Server-authoritative with client prediction |

### Core Mechanics

**Driving Model:**
- **Acceleration:** Gradual buildup with nitro boost option
- **Drift System:** Hold brake while turning → build drift meter → release for speed boost
- **Collision:** Bouncy physics with spin-out on hard impacts
- **Slipstreaming:** Drafting behind opponents increases speed by 8%

**Track Deformation System (Feasible Implementation):**

Instead of real-time mesh deformation (computationally expensive + sync nightmare), we use a **Prefab Swap System:**

1. **Track Zones:** Each track divided into 20 destructible zones
2. **Zone States:** `intact`, `cracked`, `destroyed`, `crater`
3. **Core Charges:** Power-up item, max 2 per player
4. **Detonation:** Server validates charge use → broadcasts zone state change
5. **Visual:** Pre-modeled mesh variants swap instantly
6. **Physics:** Rapier collision shapes pre-computed for each state

```typescript
// Zone state management
interface TrackZone {
  id: number;
  state: 'intact' | 'cracked' | 'destroyed' | 'crater';
  collisionMesh: ColliderDesc;
  visualMesh: THREE.Mesh;
}

// Server-side zone destruction
function detonateZone(zoneId: number, chargeLevel: number) {
  const zone = zones[zoneId];
  const newState = getNextState(zone.state, chargeLevel);
  
  // Broadcast to all clients
  io.to(raceRoom).emit('zone_update', { zoneId, newState });
  
  // Update server physics
  world.removeCollider(zone.collider);
  zone.collider = world.createCollider(ZONE_COLLIDERS[newState]);
}
```

**Power-Ups:**
| Item | Effect | Duration |
|------|--------|----------|
| Nitro | 40% speed boost | 2 seconds |
| Core Charge | Destroys track zone | Instant |
| Shield | Ignore next collision | 5 seconds |
| EMP | Disable nearby opponent controls | 1.5 seconds |
| Oil Slick | Drop hazard behind | 10 seconds on track |

### Networking Architecture

**Tick Rates:**
- Server: 20 TPS (physics simulation)
- Client: 60 FPS (interpolated rendering)
- Input Send: 60 Hz (every frame)

**Client-Side Prediction:**
```typescript
// Client prediction loop
function tick() {
  // 1. Sample local input
  const input = captureInput();
  inputBuffer.push({ tick: currentTick, input });
  
  // 2. Apply input to local simulation
  applyInput(localCar, input);
  simulatePhysics(1/60);
  
  // 3. Send input to server
  socket.emit('input', { tick: currentTick, input });
  
  // 4. Render interpolated state
  renderCar(localCar);
}

// Server reconciliation
socket.on('state_update', (serverState) => {
  // Rewind to server tick
  localCar.setPosition(serverState.position);
  localCar.setVelocity(serverState.velocity);
  
  // Replay unacknowledged inputs
  inputBuffer
    .filter(i => i.tick > serverState.tick)
    .forEach(i => {
      applyInput(localCar, i.input);
      simulatePhysics(1/60);
    });
});
```

### Visual Style
- Neon-lit cyberpunk aesthetic
- Dynamic lighting from car headlights
- Particle effects: sparks on collision, smoke on drift, explosion on detonation
- Post-processing: bloom, chromatic aberration during boost

---

## 🎮 GAME 2: BLADE & PIXEL
*2.5D Platform Fighter with Expression Mapping*

### Game Overview
| Aspect | Specification |
|--------|---------------|
| Players | 2-4 per match |
| Match Format | Best of 3 stocks or 3 minutes |
| View | Side-scrolling 2.5D |
| Engine | Phaser 3 (Canvas + WebGL) |
| Networking | Rollback netcode (GGPO-style) over WebRTC |

### Core Fighting Mechanics

**Movement:**
- Walk, run, crouch, jump (2x aerial)
- Air dodge (8 directions, 15 frame cooldown)
- Wall jump (once per airborne state)
- Fast fall (tap down while airborne)

**Combat System:**
- **Light Attack:** Fast, low damage, combo starter (6 frame startup)
- **Heavy Attack:** Slow, high knockback (18 frame startup)
- **Special Attacks:** 4 per character (Neutral, Side, Up, Down)
- **Grab:** Beats shield, throwable in 4 directions
- **Shield:** Absorbs damage, shrinks with use, shield-break = stun

**Knockback Formula:**
```typescript
function calculateKnockback(
  basePower: number,
  damage: number,
  targetPercent: number,
  weight: number
): Vector2 {
  const percentMultiplier = (targetPercent / 10) + 2;
  const weightFactor = 200 / (weight + 100);
  const knockbackForce = basePower * percentMultiplier * weightFactor * 0.03;
  
  return baseAngle.normalize().multiplyScalar(knockbackForce);
}
```

**Directional Influence (DI):**
- During knockback, player input shifts trajectory by up to 18°
- Survival DI: Hold perpendicular to knockback to survive longer
- Combo DI: Mix up to escape combos

### Character Roster (Launch: 8 Characters)

| Character | Archetype | Weight | Special Mechanic |
|-----------|-----------|--------|------------------|
| Volt | Rushdown | Light | Chain lightning between nearby opponents |
| Granite | Grappler | Heavy | Super armor on heavy attacks |
| Whisper | Zoner | Light | Projectile traps, teleport |
| Blaze | Shoto | Medium | Fireball, dragon punch classics |
| Frost | Defensive | Medium | Counter stance, freeze status |
| Echo | Trickster | Light | Clone illusions, misdirection |
| Titan | Super Heavy | Very Heavy | Slow but devastating, armor |
| Glitch | Technical | Medium | Frame data manipulation (unique!) |

### Facial Expression Mapping (Feasible Implementation)

**Challenge:** Continuous facial tracking is CPU-intensive and distracts from the fighting.

**Solution:** Async Expression Sampling via Web Worker

```typescript
// Main thread - game loop stays clean
const expressionWorker = new Worker('expression-worker.js');

expressionWorker.onmessage = (e) => {
  const { expression } = e.data; // 'happy' | 'angry' | 'shocked' | 'neutral'
  setCharacterExpression(localPlayer, expression);
  socket.emit('expression', expression); // Sync to opponent
};

// Web Worker (expression-worker.js)
import * as faceapi from 'face-api.js';

let lastDetection = 0;
const SAMPLE_INTERVAL = 500; // Only check every 500ms

async function detectLoop() {
  if (Date.now() - lastDetection < SAMPLE_INTERVAL) {
    requestAnimationFrame(detectLoop);
    return;
  }
  
  const detection = await faceapi.detectSingleFace(video)
    .withFaceExpressions();
  
  if (detection) {
    const dominant = getDominantExpression(detection.expressions);
    postMessage({ expression: dominant });
  }
  
  lastDetection = Date.now();
  requestAnimationFrame(detectLoop);
}
```

**Sprite Integration:**
- Each character has 4 expression overlays (head/face region)
- Expression layer composited on top of body animations
- Smooth blend transitions between expressions

### Rollback Netcode Implementation

**Why Rollback?** Fighting games require frame-perfect inputs. Traditional delay-based netcode adds input lag. Rollback simulates ahead and corrects when remote inputs arrive.

```typescript
class RollbackNetcode {
  private gameStates: GameState[] = []; // Ring buffer, 7 frames
  private localInputs: Input[] = [];
  private remoteInputs: Input[] = [];
  private confirmedFrame = 0;
  
  tick() {
    const currentFrame = this.confirmedFrame + this.localInputs.length;
    
    // Save state for potential rollback
    this.gameStates.push(captureGameState());
    if (this.gameStates.length > 7) this.gameStates.shift();
    
    // Predict remote input (repeat last known)
    const predictedRemote = this.remoteInputs[this.remoteInputs.length - 1] 
      || DEFAULT_INPUT;
    
    // Simulate frame
    simulateFrame(this.localInputs[currentFrame], predictedRemote);
  }
  
  onRemoteInput(frame: number, input: Input) {
    // Check if prediction was wrong
    if (this.remoteInputs[frame] !== input) {
      // ROLLBACK!
      const framesToResimulate = this.confirmedFrame - frame;
      
      // Restore old state
      restoreGameState(this.gameStates[frame - this.confirmedFrame]);
      
      // Resimulate with correct inputs
      for (let f = frame; f <= this.confirmedFrame; f++) {
        simulateFrame(this.localInputs[f], this.remoteInputs[f]);
      }
    }
    
    this.remoteInputs[frame] = input;
    this.confirmedFrame = Math.min(this.confirmedFrame + 1, frame);
  }
}
```

---

## 🎮 GAME 3: MIND COLLAPSE
*Competitive Puzzle Attack with Adrenaline Mechanics*

### Game Overview
| Aspect | Specification |
|--------|---------------|
| Players | 2 (1v1) or 4 (FFA) |
| Match Length | Until knockout, ~3-7 minutes |
| Style | Tetris-style falling blocks |
| Engine | Raw Canvas 2D |
| Networking | Turn-based state sync via Supabase Realtime |

### Core Puzzle Mechanics

**Block System:**
- 7 tetromino shapes (I, O, T, S, Z, J, L)
- 4 special blocks: Bomb (clears 3x3), Anchor (drops faster), Ghost (passes through), Rainbow (matches any color)
- Rotation: SRS (Super Rotation System) with wall kicks

**Garbage System:**
When you clear lines, garbage blocks queue for your opponent:
| Lines Cleared | Garbage Sent |
|---------------|--------------|
| 1 | 0 |
| 2 | 1 |
| 3 | 2 |
| 4 (Tetris) | 4 |
| T-Spin Single | 2 |
| T-Spin Double | 4 |
| T-Spin Triple | 6 |
| All Clear | 10 |

### Adrenaline System (APM-Based Alternative)

**Challenge:** Web Bluetooth is blocked on iOS and many browsers.

**Solution:** APM (Actions Per Minute) Adrenaline Bar

```typescript
interface AdrenalineState {
  apmHistory: number[];      // Last 30 seconds of action counts
  currentLevel: number;      // 0-100
  dropSpeedMultiplier: number;
  garbageMultiplier: number;
}

function calculateAdrenaline(actions: number[]): AdrenalineState {
  const recentAPM = actions.slice(-30).reduce((a, b) => a + b, 0) * 2;
  
  let level: number;
  let dropMult: number;
  let garbageMult: number;
  
  if (recentAPM < 60) {
    level = 0;
    dropMult = 1.0;
    garbageMult = 1.0;
  } else if (recentAPM < 120) {
    level = 50;
    dropMult = 1.25;
    garbageMult = 1.5;
  } else {
    level = 100;
    dropMult = 1.5;
    garbageMult = 2.0;  // DANGER ZONE
  }
  
  return { apmHistory: actions, currentLevel: level, dropSpeedMultiplier: dropMult, garbageMultiplier: garbageMult };
}
```

**Optional Heart Rate Mode (Bluetooth):**
- Enabled in settings for compatible devices
- Heart rate > 120 BPM triggers adrenaline mode
- Displayed as "HARDCORE MODE" badge in match

### Visual Feedback
- Screen shake on garbage received
- Pulse effects when adrenaline spikes
- Particle explosion on line clears
- Opponent board visible in miniature (real-time sync)

---

## 🎮 GAME 4: GALACTIC SIEGE
*4-Player Co-op Bullet Hell with Asymmetric Roles*

### Game Overview
| Aspect | Specification |
|--------|---------------|
| Players | 4 (3 Pilots + 1 Commander) |
| Match Length | 15-30 minutes |
| Style | Twin-stick bullet hell |
| Engine | PixiJS (WebGL) |
| Networking | Deterministic lockstep |

### Role System

**Pilots (3 Players - Keyboard/Controller):**
| Class | HP | Speed | Special |
|-------|----|----|---------|
| Striker | 100 | Fast | Rapid fire, weak shots |
| Guardian | 200 | Slow | Shield deployable, moderate damage |
| Healer | 80 | Medium | Heal beam, weak attack |

**Commander (1 Player - Mobile/Touch):**
- Draws shield walls with finger (dissipates after 3 seconds)
- Taps to call orbital strikes (5 second cooldown)
- Swipes to ping locations for team
- Can see minimap of entire arena

### Deterministic Bullet System

**Challenge:** 10,000 bullets cannot be networked individually.

**Solution:** Seeded Deterministic Simulation

```typescript
// Shared seed ensures identical simulation across all clients
class DeterministicBulletSystem {
  private rng: SeededRandom;
  
  constructor(seed: number) {
    this.rng = new SeededRandom(seed);
  }
  
  spawnPattern(patternId: string, origin: Vector2, timestamp: number) {
    const pattern = PATTERNS[patternId];
    const bullets: Bullet[] = [];
    
    for (let i = 0; i < pattern.bulletCount; i++) {
      const angle = pattern.baseAngle + (i * pattern.spread) + 
        this.rng.range(-pattern.randomness, pattern.randomness);
      const speed = pattern.speed + this.rng.range(-5, 5);
      
      bullets.push({
        id: `${timestamp}-${i}`,
        position: origin.clone(),
        velocity: Vector2.fromAngle(angle).multiplyScalar(speed),
        damage: pattern.damage,
        lifetime: pattern.lifetime
      });
    }
    
    return bullets;
  }
}

// Server only sends high-level events
socket.on('boss_attack', ({ patternId, origin, timestamp }) => {
  const bullets = bulletSystem.spawnPattern(patternId, origin, timestamp);
  // All clients generate identical bullets from same seed
});
```

**Collision Validation:** Server runs lightweight collision check against player hitboxes using the same deterministic system.

### Boss Design (5 Bosses)

| Boss | Phase 1 | Phase 2 | Phase 3 |
|------|---------|---------|---------|
| Sentinel | Straight lines | Spiral patterns | Homing missiles |
| Hivemind | Spawns minions | Bullet walls | Swarm attack |
| Void Walker | Teleport strikes | Darkness zones | Instant death beams (telegraphed) |
| Titan Mech | Punch attacks | Laser sweeps | Bullet tsunami |
| Final: Omega | All previous patterns | Combined mechanics | Enrage timer |

---

## 🎮 GAME 5: TRUTH OR DARE: UNLEASHED
*Social Party Game with ML-Powered Analysis*

### Game Overview
| Aspect | Specification |
|--------|---------------|
| Players | 4-8 per room |
| Round Length | 5-10 minutes per full rotation |
| Engine | LiveKit Video + React |
| Features | Webcam required |

### Core Mechanics

**Round Flow:**
1. Spinner determines active player
2. Random selection: Truth (70%) or Dare (30%)
3. AI generates context-aware prompt based on player history
4. Player performs (30 second timer)
5. Group votes: Completed / Failed
6. Coins awarded/deducted based on result

**Prompt Generation (Gemini):**
```
Context:
- Player: {name}, Age category: {adult/teen}
- Previous truths answered: {list}
- Room vibe setting: {family/friends/spicy}
- Players in room: {list of names}

Generate a Truth question that:
1. Is appropriate for the vibe setting
2. Hasn't been asked before
3. References other players when possible
4. Is genuinely interesting/revealing

Return JSON: { "prompt": "...", "difficulty": 1-5 }
```

### Stress Meter (Feasible "Lie Detection")

**Reframing:** Not a lie detector (scientifically dubious), but a "Stress/Nervousness Meter" for entertainment.

**Tracked Signals:**
- Blink rate (elevated = stress)
- Head micro-movements (nodding/shaking)
- Eye contact (looking away = suspicious)
- Voice pitch variation (via audio analysis)

```typescript
// Client-side stress calculation (MediaPipe Face Mesh)
class StressMeter {
  private blinkHistory: number[] = [];
  private movementHistory: Vector2[] = [];
  
  async analyze(video: HTMLVideoElement): Promise<number> {
    const results = await faceMesh.process(video);
    
    // Blink detection (eye aspect ratio)
    const ear = calculateEyeAspectRatio(results.faceLandmarks);
    const isBlinking = ear < 0.2;
    this.blinkHistory.push(isBlinking ? 1 : 0);
    
    // Movement tracking
    const nosePos = results.faceLandmarks[1];
    this.movementHistory.push(nosePos);
    
    // Calculate stress score (0-100)
    const blinkRate = this.blinkHistory.slice(-60).reduce((a,b) => a+b) * 2;
    const movement = this.calculateJitter(this.movementHistory.slice(-30));
    
    const stressScore = Math.min(100, (blinkRate * 2) + (movement * 50));
    return stressScore;
  }
}
```

**UI Display:** Animated meter above player's video feed, ranges from green (calm) to red (suspicious).

---

## 🎮 GAME 6: CARD-JUTSU PRO
*Strategic TCG with High-Stakes Wagering*

### Game Overview
| Aspect | Specification |
|--------|---------------|
| Players | 2 (1v1) |
| Match Length | 10-20 minutes |
| Engine | Framer Motion + React |
| Networking | Server-authoritative turns |

### Card System

**Card Types:**
- **Creatures:** Placed in lanes, attack/defend
- **Spells:** Instant effects, then discarded  
- **Enchantments:** Persistent effects on lane
- **Artifacts:** Equipment for creatures

**Elements (Rock-Paper-Scissors mechanic):**
- Fire > Nature > Water > Fire
- Light <> Dark (mutual weakness)
- Neutral: No advantages/weaknesses

**Rarity Tiers:**
| Tier | Drop Rate | Power Level | Tradeable |
|------|-----------|-------------|-----------|
| Common | 60% | Base | Yes |
| Uncommon | 25% | +20% | Yes |
| Rare | 10% | +40% | Yes |
| Legendary | 4% | +60% | Yes |
| Mythic | 1% | +100% | **Account-bound** |

### Card Burning Protocol (Deathmatch Mode)

**Security Implementation:**

```sql
-- Transaction flow for Deathmatch
BEGIN;

-- 1. Lock both players' cards
UPDATE card_inventory 
SET locked = true, locked_reason = 'deathmatch', match_id = $match_id
WHERE card_id = ANY($player1_wager_cards) OR card_id = ANY($player2_wager_cards);

-- 2. Create wager record
INSERT INTO deathmatches (id, player1_id, player2_id, p1_cards, p2_cards, status)
VALUES ($match_id, $p1, $p2, $p1_cards, $p2_cards, 'active');

COMMIT;

-- On match completion (Edge Function)
BEGIN;

-- Transfer ownership
UPDATE card_inventory 
SET owner_id = $winner_id, locked = false, locked_reason = null
WHERE card_id = ANY($loser_cards) AND match_id = $match_id;

UPDATE card_inventory
SET locked = false, locked_reason = null  
WHERE owner_id = $winner_id AND match_id = $match_id;

-- Close match
UPDATE deathmatches SET status = 'completed', winner_id = $winner_id
WHERE id = $match_id;

COMMIT;
```

**Disconnect Protection:** 60-second reconnection window. After timeout, disconnected player auto-forfeits.

### 3D Card Visuals (Framer Motion)

```tsx
function Card3D({ card, isHovered }) {
  const ref = useRef<HTMLDivElement>(null);
  
  const handleMouseMove = (e: MouseEvent) => {
    const rect = ref.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    
    ref.current.style.transform = `
      perspective(1000px)
      rotateY(${x * 20}deg)
      rotateX(${-y * 20}deg)
      scale(${isHovered ? 1.1 : 1})
    `;
  };
  
  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMouseMove}
      className="card-3d"
      initial={{ opacity: 0, y: 50 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ boxShadow: "0 20px 40px rgba(0,0,0,0.3)" }}
    >
      <img src={card.artUrl} alt={card.name} />
      <div className="card-stats">{card.attack} / {card.defense}</div>
      <div className={`card-element ${card.element}`} />
    </motion.div>
  );
}
```

---

## 🎮 GAME 7: DECEIT
*Proximity Social Deduction Horror*

### Game Overview
| Aspect | Specification |
|--------|---------------|
| Players | 8 (6 Crew + 2 Killers) |
| Match Length | 10-15 minutes |
| View | Top-down 2D |
| Engine | Phaser 3 + LiveKit Audio |

### Core Mechanics

**Crew Win Condition:** Complete all tasks OR identify both killers
**Killer Win Condition:** Eliminate enough crew (varies by player count)

**Vision System:**
- 90° forward vision cone
- Walls block line of sight
- Limited range (darkness mechanic)
- Killers have slightly expanded vision

**Task System (12 unique tasks):**
- Wire repair (connect matching colors)
- Code input (memory sequence)
- Calibration (timing minigame)
- Download (progress bar, vulnerable)
- And 8 more...

### Death Echo System

**Implementation:**
```typescript
// On murder event (server-side)
function processMurder(killer: Player, victim: Player, location: Vector2) {
  // 1. Record victim's last 1.5 seconds of audio
  const audioBuffer = victim.connection.getRecentAudio(1500);
  
  // 2. Create echo source at death location
  const echo = {
    id: generateId(),
    position: location,
    audioBuffer: audioBuffer,
    createdAt: Date.now(),
    duration: 3000, // 3 second fade
    radius: 500    // Units
  };
  
  // 3. For each nearby player, stream with reverb
  players.filter(p => p.id !== killer.id && p.id !== victim.id)
    .forEach(p => {
      const distance = p.position.distanceTo(location);
      if (distance < echo.radius) {
        const volume = 1 - (distance / echo.radius);
        streamEchoToPlayer(p, audioBuffer, volume);
      }
    });
}

// Client-side audio processing
function playDeathEcho(audioBuffer: ArrayBuffer, volume: number) {
  const context = new AudioContext();
  const source = context.createBufferSource();
  const convolver = context.createConvolver();
  const gain = context.createGain();
  
  // Heavy reverb for haunting echo effect
  convolver.buffer = HALL_REVERB_IMPULSE;
  
  // Fade out over 3 seconds
  gain.gain.setValueAtTime(volume, context.currentTime);
  gain.gain.linearRampToValueAtTime(0, context.currentTime + 3);
  
  source.buffer = await context.decodeAudioData(audioBuffer);
  source.connect(convolver).connect(gain).connect(context.destination);
  source.start();
}
```

### Proximity Voice Implementation

```typescript
// Spatial audio mixing (server coordinates with LiveKit)
class SpatialAudioMixer {
  private participants: Map<string, ParticipantAudio>;
  private walls: Wall[];
  
  updateAudio(localPlayer: Player) {
    this.participants.forEach((audio, participantId) => {
      const otherPlayer = getPlayer(participantId);
      const distance = localPlayer.position.distanceTo(otherPlayer.position);
      
      // Check for walls between players
      const wallBlocking = this.isWallBetween(
        localPlayer.position, 
        otherPlayer.position
      );
      
      let volume = 0;
      if (!wallBlocking && distance < MAX_AUDIO_DISTANCE) {
        volume = Math.pow(1 - distance / MAX_AUDIO_DISTANCE, 2);
      }
      
      audio.setVolume(volume);
      audio.setPan(calculatePan(localPlayer, otherPlayer));
    });
  }
}
```

---

## 🎮 GAME 8: THE GAUNTLET
*AI-Directed Roguelite Dungeon Crawler*

### Game Overview
| Aspect | Specification |
|--------|---------------|
| Players | 1-4 co-op |
| Run Length | 20-60 minutes |
| View | Top-down action RPG |
| Engine | Phaser 3 |
| AI | Gemini as Dungeon Master |

### Class System (4 Classes)

| Class | Role | Primary Stat | Special |
|-------|------|--------------|---------|
| Knight | Tank | Vitality | Taunt, block |
| Mage | DPS | Intelligence | AoE spells |
| Rogue | Burst | Agility | Backstab, stealth |
| Cleric | Support | Wisdom | Heals, buffs |

### Loot System

**Rarity:** Common → Uncommon → Rare → Epic → Legendary
**Affixes:** Procedurally generated stat bonuses
**Synergies:** Set bonuses for matching equipment

### AI Dungeon Master (Feasible Implementation)

**Challenge:** LLM latency (3-10 seconds) breaks gameplay flow.

**Solution:** Asynchronous "Director" System

**Room Chunk Library (50+ pre-built rooms):**
- Combat rooms (varying enemy compositions)
- Treasure rooms
- Trap corridors
- Puzzle rooms
- Rest areas
- Boss arenas
- Secret rooms

**AI Generates Mutator Matrix, Not Rooms:**

```typescript
// At floor start, before gameplay
async function generateFloorPlan(floorNumber: number, partyState: PartyState) {
  const prompt = `
    You are the Dungeon Master for floor ${floorNumber}.
    
    Party Status:
    - Knight: ${partyState.knight.hp}/${partyState.knight.maxHp} HP, 
      Gear Score: ${partyState.knight.gearScore}
    - Mage: ${partyState.mage.hp}/${partyState.mage.maxHp} HP,
      Mana Pots: ${partyState.mage.manaPots}
    - [... other party members ...]
    
    Recent History:
    - Floor ${floorNumber - 1}: ${previousFloor.summary}
    - Deaths this run: ${deaths}
    - Current streak: ${killStreak} kills without taking damage
    
    Generate a JSON response with these parameters:
    {
      "difficulty_modifier": 0.5-2.0,  // Scales enemy HP/damage
      "room_sequence": ["combat", "trap", "rest", "combat", "boss"],
      "enemy_types": ["skeleton", "ghost", "golem"],
      "trap_density": 0.0-1.0,
      "loot_quality_boost": 0.0-0.5,
      "special_event": null | "merchant" | "shrine" | "miniboss",
      "boss_variant": "standard" | "enraged" | "weakened",
      "dm_taunt": "A message to display to players"
    }
    
    Rules:
    1. If party is struggling (low HP, deaths), reduce difficulty
    2. If party is dominating, increase difficulty
    3. Every 5 floors should feel harder
    4. Floor 10, 20, 30 are major bosses - always hard
  `;
  
  const response = await gemini.generateContent(prompt);
  const mutators = JSON.parse(response.text);
  
  // Apply mutators to pre-built room chunks
  return buildFloorFromMutators(mutators);
}
```

**Result:** Floor generation takes 2-3 seconds (shown as loading screen with DM taunt), then gameplay is instant.

---

## 💰 ECONOMY & PROGRESSION

### GaymerCoins (GC) Flow

**Earning:**
| Activity | GC Earned |
|----------|-----------|
| Win any game | 50-200 (based on difficulty) |
| Complete achievement | 25-500 |
| Daily login | 50 |
| Weekly challenges | 200 |
| First win of the day | 100 bonus |
| Tournament placement | 500-5000 |

**Spending:**
| Item | GC Cost |
|------|---------|
| Card pack (5 cards) | 100 |
| Cosmetic avatar item | 200-1000 |
| Emote unlock | 150 |
| Tournament entry | 500 |
| Betting (min/max) | 10-1000 |

### Progression Systems

**Global Level:** XP earned from all games, unlocks cosmetics
**Game-Specific ELO:** Competitive ranking per game
**Battle Pass (Optional):** Seasonal rewards track

---

## 🔒 SECURITY CONSIDERATIONS

### Anti-Cheat Measures
1. **Server-Authoritative Logic:** Critical calculations never trust client
2. **Input Validation:** Rate limiting, sanity checks on all inputs
3. **Replay System:** Full match recording for dispute resolution
4. **Pattern Detection:** Flag suspicious win rates, APM, etc.

### Data Privacy
1. **Webcam Data:** Processed client-side only, never transmitted
2. **Voice Chat:** E2E encrypted via LiveKit
3. **GDPR Compliance:** Data export, deletion on request

---

## 📅 IMPLEMENTATION ROADMAP

### Phase 1: Foundation (Weeks 1-8)
- [ ] Next.js project setup with Supabase integration
- [ ] User authentication flow (email, Google, Discord)
- [ ] Database schema implementation
- [ ] GaymerCoin economy with transactions
- [ ] Basic profile system

### Phase 2: 3D Hub (Weeks 9-16)
- [ ] R3F lobby environment
- [ ] ReadyPlayerMe avatar integration
- [ ] Basic movement and navigation
- [ ] LiveKit proximity voice chat
- [ ] Game cabinet interaction system

### Phase 3: First Games (Weeks 17-28)
- [ ] Card-Jutsu Pro (validates transactions, turn-based)
- [ ] Mind Collapse (validates real-time sync)
- [ ] Basic matchmaking queue

### Phase 4: Advanced Games (Weeks 29-44)
- [ ] Neon Drift (physics, prediction)
- [ ] Deceit (spatial audio, complex state)
- [ ] Spectator mode + betting system

### Phase 5: AI & Polish (Weeks 45-56)
- [ ] The Gauntlet (Gemini integration)
- [ ] Blade & Pixel (rollback netcode)
- [ ] G-Bot AI spectator
- [ ] Galactic Siege + Truth or Dare

### Phase 6: Launch Prep (Weeks 57-60)
- [ ] Load testing
- [ ] Security audit
- [ ] Beta testing
- [ ] Marketing site
- [ ] Launch!

---

## 🎯 SUCCESS METRICS

| Metric | Target (Month 3 Post-Launch) |
|--------|------------------------------|
| Daily Active Users | 10,000 |
| Concurrent Players | 1,000 |
| Avg. Session Length | 25 minutes |
| Day 7 Retention | 25% |
| Day 30 Retention | 10% |
| Games Played / User / Day | 3 |

---

## 📝 APPENDIX: TECHNICAL NOTES

### Performance Budgets
- Initial Load: < 3 seconds
- Time to Interactive: < 5 seconds
- Frame Rate: 60fps minimum (30fps on low-end)
- Memory: < 500MB (lobby), < 300MB (per game)

### Browser Support
- Chrome 90+, Firefox 88+, Safari 15+, Edge 90+
- Mobile: iOS Safari 15+, Chrome Android 90+

### Fallback Strategies
- No WebGL → 2D Canvas fallback for applicable games
- No WebRTC → Socket.io fallback (higher latency)
- No webcam → Skip face features, disable Truth or Dare

---

*This document is the north star for Project Gaymer. All technical decisions should reference this blueprint.*
