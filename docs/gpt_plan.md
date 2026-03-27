# 🚀 PROJECT GAYMER: THE GPT MASTER PLAN 🚀
**Format:** Grounded, Powerful, and Technical (GPT) System Architecture & Blueprint

This document translates the massive ambition of the original "Gemini Plan" into a highly structured, technically feasible, and scalable execution strategy. We retain the "crazy" mechanics but ground them in realistic engineering practices, optimized networking models, and step-by-step phased rollouts.

---

## 🏗️ GLOBAL ARCHITECTURE & TECH STACK
*   **Frontend Meta-Framework:** Next.js (App Router) for routing, auth, SSR, and API endpoints.
*   **Database & Auth:** Supabase (Postgres, Row Level Security, Realtime Subscriptions).
*   **3D / Graphics Rendering:** WebGL via React Three Fiber (R3F) and Three.js. Phaser 3 / PixiJS for 2D.
*   **Real-time Networking (State):** Socket.io (Node.js/Redis) for authoritative game state; WebRTC DataChannels for peer-to-peer low latency.
*   **Real-time Audio/Video:** LiveKit for robust, scalable SFU (Selective Forwarding Unit) based WebRTC.

---

## 🌐 THE META-LAYER: The 3D Hub & Global Mechanics
**Concept:** A persistent, interactive 3D lobby that connects all games seamlessly.
*   **Tech & Feasibility:** R3F with `three/drei` for rapid 3D prototyping. Instanced meshes used to render up to 50 players in a lobby without degrading FPS. 
*   **Avatars:** ReadyPlayerMe integration. We cache the GLTF models via CDN to ensure fast load times.
*   **Spatial Audio:** LiveKit's spatial audio API automatically handles distance-based volume attenuation (Proximity Voice Chat).
*   **The AI Spectator (G-Bot):** Instead of constant audio TTS which can be noisy and expensive, G-Bot is a global chat bot overlay (using OpenAI/Gemini structured outputs) that reads game end-state webhooks and drops brutal, context-aware text roasts in the global lobby chat.
*   **Betting Kiosks:** Supabase transactions. "GaymerCoins" (GC) are locked in an escrow table when a bet starts, and distributed via a database trigger when the match concludes.

---

## 🎮 CORE GAMES MULTIPLAYER STRATEGY

### GAME 1: Neon Drift (Cyberpunk Physics Racing)
*   **Core Tech:** React Three Fiber, Rapier (WASM Physics).
*   **Feasibility Adjustment (Track Deformation):** True real-time 3D mesh deformation is highly expensive to sync over a network. **GPT Solution:** Pre-defined "fracture zones". Players trigger explosives that swap the track mesh in that specific zone to a "destroyed" pre-rendered state. The Rapier collision mesh updates instantly on all clients.
*   **Networking:** Client-side prediction with server-reconciliation. The server runs a headless Rapier loop at 20 ticks-per-second (TPS) to validate final laps and collisions.

### GAME 2: Blade & Pixel (2.5D Smash Bros Fighter)
*   **Core Tech:** Phaser 3 (Canvas rendering).
*   **Feasibility Adjustment (Facial Mocap):** Mapping real-world smiles to sprites continuously is CPU-intensive. **GPT Solution:** Asynchronous feature mapping. `face-api.js` runs isolated on a Web Worker polling every 500ms. It detects 4 distinct expressions (Happy, Angry, Shocked, Neutral) and triggers pre-baked animation states on the client sprite. The core 60fps fighting logic remains purely dedicated to input handling using GGPO-style rollback netcode over WebRTC Data Channels.

### GAME 3: Mind Collapse (Attack-Puzzle)
*   **Core Tech:** HTML5 Canvas, Zustand.
*   **Feasibility Adjustment (Heart Rate Syncer):** Web Bluetooth API is blocked on many browsers/devices (e.g., standard iOS). **GPT Solution:** Keep Bluetooth as an *opt-in* hardcore mode. Add an "APM (Actions Per Minute) Adrenaline Bar" as the default fallback. The faster a player places blocks, the higher the APM meter goes, multiplying the garbage sent but drastically accelerating their own drop speed.

### GAME 4: Galactic Siege (Co-op Bullet Hell)
*   **Core Tech:** PixiJS (WebGL).
*   **Feasibility Adjustment (10,000 Networked Bullets):** Sending 10k object coordinates over a WebSocket is a recipe for server crashing and network congestion. **GPT Solution:** Deterministic Lockstep Protocol. The server only sends a random **Seed** and **Event Triggers** (e.g., "Boss 1 fired Attack Pattern A at timestamp X"). Clients simulate the 10,000 bullet trajectories locally using math logic. The server only validates player hitboxes against the timestamped pattern data. 

### GAME 5: Truth or Dare: Unleashed (Social/Party)
*   **Core Tech:** LiveKit (Video Streams), TensorFlow.js.
*   **Feasibility Adjustment (AI Lie Detector):** True polygraphs via webcam aren't scientifically flawless. **GPT Solution:** We re-frame it as a "Stress Meter". The client-side ML (`mediapipe` face mesh) tracks blink rate rate and head micromovements. High values increase the "Suspicion UI Bar". It's purely client-side computed to save server costs, then broadcasts the meter percentage to the room via LiveKit data packets.

### GAME 6: Card-Jutsu Pro (TCG & Marketplace)
*   **Core Tech:** Framer Motion, Next.js Server Actions.
*   **Feasibility Adjustment (Card Burning):** Fully feasible, but requires extreme security. **GPT Solution:** Use Postgres ACID transactions. When a Deathmatch begins, the server moves one card from each player into an `active_wager` table. If a player disconnects to avoid losing, the server auto-forfeits them after 60 seconds and assigns the wagared cards to the victor.

### GAME 7: Deceit (Proximity Social Deduction)
*   **Core Tech:** Phaser 3 (2D Top-Down), LiveKit Audio.
*   **Feasibility Adjustment (Death Echos & Raycast Lighting):** Phaser 3 has native 2D raycasting plugins for vision cones. **GPT Solution (Death Echos):** When a murder event hits the server, it instructs the victim's client to record a 1.5-second audio buffer. The server then triggers a synthetic "echo object" at the death coordinates that plays that buffer back to nearby clients with heavy Web Audio API reverb applied, fading out over 3 seconds.

### GAME 8: The Gauntlet (Infinite Rogue-Lite Co-Op)
*   **Core Tech:** Phaser 3, Gemini/GPT API.
*   **Feasibility Adjustment (The AI Dungeon Master):** Prompting an LLM for an entire room's layout during gameplay introduces 3-10 seconds of latency (loading screen lag). **GPT Solution:** The LLM operates *asynchronously* as a "Director." We author 50+ modular room chunks. At the start of a floor, the LLM analyzes player stats via a fast JSON prompt and returns a "Mutator Matrix" (`{"difficulty_spike": true, "selected_boss": "fire_golem", "trap_multiplier": 1.5, "healing_drop_rate": 0.2}`). The game engine instantly generates the floor based on these AI parameters.

---

## 🚀 IMPLEMENTATION PHASES

*   **PHASE 1: Meta-Layer & Fundamentals (Months 1-2)**
    *   Initialize Next.js + Supabase environment.
    *   Build the user auth flow, economy database (GaymerCoins), and profile system.
    *   Deploy the R3F 3D Lobby with simple LiveKit proximity chat.
*   **PHASE 2: Async & Turn-Based Games (Months 3-4)**
    *   Launch **Card-Jutsu Pro** (Validates secure transactions and asset ownership).
    *   Launch **Mind Collapse** (Validates simple WebSocket competitive state).
*   **PHASE 3: High-Fidelity & Real-time (Months 5-7)**
    *   Launch **Neon Drift** (Server authoritative physics).
    *   Launch **Deceit** (2D Raycasting + Spatial audio tricks).
*   **PHASE 4: AI & Hardcore Realtime Networking (Months 8-10)**
    *   Integrate Gemini LLM for **The Gauntlet**.
    *   Roll out aggressive WebRTC DataChannel networking for **Blade & Pixel**.
    *   Implement **Truth or Dare** stress-meter features using ML pipelines.