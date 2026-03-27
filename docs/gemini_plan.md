# 🚀 PROJECT GAYMER: THE "EKDUM CRAZY" GEMINI MASTER PLAN 🚀
**Format:** Deep-Dive Game-by-Game Architecture & Feature Blueprint

This document completely eschews standard step-by-step phases. Instead, we are breaking down the absolute madness, technical architecture, and "crazy" mechanics of every single game and the meta-layer. 

---

## 🌐 THE META-LAYER: The 3D Hub & Global Mechanics
Before diving into the games, the connective tissue must be established. You do not use a menu to select games; you live in the lobby.
*   **The R3F Arcade:** A fully interactive 3D arcade built in React Three Fiber.
*   **ReadyPlayerMe Avatars:** Players take a selfie, generate a 3D model, and use standard WASD/Touch controls to walk around.
*   **Proximity Voice Chat (LiveKit):** Audio dynamically scales based on avatar distance. 
*   **"G-Bot" The AI Roaster:** Gemini-powered spectating bot. It constantly watches matches across all games. If you choke a win, G-Bot announces your failure in the 3D lobby via TTS.
*   **Spectator Betting Kiosks:** Walk up to a kiosk in the 3D lobby to bet your "GaymerCoins" on the outcome of live matches currently happening in any of the 8 games.

---

## 🎮 GAME 1: Neon Drift (Cyberpunk Physics Racing)
*Top-down, hyper-speed multiplayer racing where the track fights back.*
*   **Core Tech:** React Three Fiber, Rapier Physics Engine, `socket.io-client` with client-side prediction.
*   **Gameplay Mechanics:** 8-player races, drift-to-boost mechanics, and destructible environments.
*   **"Ekdum Crazy" Feature - Track Deformation:** Players can acquire "Core Charges." Detonating these doesn't just hit players; it permanently alters the 3D collision mesh of the track for that lap, creating craters that other players must physics-ramp over.
*   **State Management:** Server authoritative position checks at 10hz, clients interpolate at 60hz for buttery smooth visuals.

## 🎮 GAME 2: Blade & Pixel (2.5D Smash Bros Fighter)
*Platform fighter demanding extreme lowest-latency networking.*
*   **Core Tech:** Phaser 3 (Canvas rendering), Custom Rollback Netcode (GGPO architecture), WebRTC DataChannels.
*   **Gameplay Mechanics:** Health percentages, knockback physics, directional influence (DI), and parries.
*   **"Ekdum Crazy" Feature - Real-Time Facial Mocap:** Uses the player's webcam and `FaceAPI.js` to map their real-world expressions onto their 2D in-game sprite. If you smile, your character smiles while doing a combo. If you get hit, your character mimics your real-life flinch.
*   **State Management:** Deterministic lockstep input sharing via WebRTC.

## 🎮 GAME 3: Mind Collapse (Attack-Puzzle)
*A Tetris-style competitive block-dropper that punishes your opponent when you score.*
*   **Core Tech:** Raw HTML5 Canvas APIs, Zustand for grid state.
*   **Gameplay Mechanics:** Clearing lines sends "Garbage Blocks" to the opponent's screen.
*   **"Ekdum Crazy" Feature - The Heart Rate Syncer:** Integration with standard Web Bluetooth API to read player heart rates via Apple Watch or generic fitness bands. As your heart rate spikes >120 BPM, your blocks drop 50% faster, but clearing a line sends *triple* the garbage to your opponent. Pure adrenaline scaling.
*   **State Management:** Turn-based atomic state synced via Supabase Realtime.

## 🎮 GAME 4: Galactic Siege (Co-op Bullet Hell)
*4-Player PvE twin-stick shooter against massive alien dreadnoughts.*
*   **Core Tech:** PixiJS (WebGL renderer for handling 10,000+ bullets on screen without frame drops).
*   **Gameplay Mechanics:** Classes (Medic, Tank, DPS), dodge-rolling, bullet-grazing for meter build.
*   **"Ekdum Crazy" Feature - Asymmetric Crossplay:** Three players on PC use WASD to dodge and shoot. The 4th player MUST be on a touch-pad/mobile phone. The mobile player acts as the "Commander," drawing shields with their finger and tapping to call down orbital lasers that clear bullets.
*   **State Management:** Node.js backend server handling the 10,000 bullet trajectory math, streaming lightweight delta-updates to clients.

## 🎮 GAME 5: Truth or Dare: Unleashed (Social/Party)
*A ruthless webcam-based party game.*
*   **Core Tech:** WebRTC MediaStreams (Video/Audio), TensorFlow.js client-side.
*   **Gameplay Mechanics:** Players spin a wheel, get asked highly targeted questions, or must perform dares on camera. 
*   **"Ekdum Crazy" Feature - AI Lie Detector:** While answering a "Truth", client-side Machine Learning models run a micro-expression analysis on the webcam feed. It projects a "Liar Percentage" meter above their video feed for all players to see. If you get caught lying, you lose GaymerCoins.
*   **State Management:** Peer-to-peer WebRTC mesh topology for zero-latency video streaming.

## 🎮 GAME 6: Card-Jutsu Pro (TCG & Marketplace)
*A strategic deck-builder with actual stakes.*
*   **Core Tech:** Framer Motion (for gorgeous 3D card tilt effects based on mouse position), Next.js Server Actions for secure transactions.
*   **Gameplay Mechanics:** 3-lane battleboard, elemental counters, mana-ramping.
*   **"Ekdum Crazy" Feature - The Card Burning Protocol:** This is a high-stakes ranked mode. If you challenge someone to a "Deathmatch" and lose, the backend smart-system permanently deletes one randomly selected rare card from the loser's database inventory and transfers it to the winner.
*   **State Management:** High-security ACID transactions on Supabase Postgres. 

## 🎮 GAME 7: Deceit (Proximity Social Deduction)
*Among Us on steroids, emphasizing terror and sound.*
*   **Core Tech:** 2D Top-Down HTML5 lighting engine, WebRTC Spatial Audio.
*   **Gameplay Mechanics:** Tasks, sabotage, 2 killers, 6 crewmates. True line-of-sight lighting (you can't see behind you).
*   **"Ekdum Crazy" Feature - Death Echos & Hot Mics:** Voice chat is strictly proximity-based. If a killer murders you in a hallway, your microphone forcefully cuts out for you—but your last 1.5 seconds of screaming continuously *echoes* down the virtual hallways fading out, allowing nearby players to triangulate the murder purely by audio.
*   **State Management:** Node.js tracking player coordinates and dynamically mixing WebRTC audio streams based on distance and walls.

## 🎮 GAME 8: The Gauntlet (Infinite Rogue-Lite Co-Op)
*4-Player dungeon crawler where you try to survive as long as possible.*
*   **Core Tech:** Phaser 3, Gemini LLM API, Procedural Gen algorithms.
*   **Gameplay Mechanics:** Loot drops, leveling up, boss room every 10 levels.
*   **"Ekdum Crazy" Feature - The AI Dungeon Master:** A live Gemini LLM acts as the direct antagonist. It reads the players' current HP, loadouts, and remaining resources. It then dynamically generates the layout, traps, and enemies for the *next* room. If you are doing too well, Gemini will actively spawn a custom nightmare room. If you are struggling, it might spawn a puzzle room instead to give you a break. The game has no coding limit; Gemini decides your fate.
*   **State Management:** LLM streaming responses parsed into JSON floor-plans, loaded dynamically by Phaser.