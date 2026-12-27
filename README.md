# Grinchy Heist — Christmas Northpole Heist Edition

**Grinchy Heist** (Santa's Christmas World) is an interactive 3D winter village and 2D top-down Christmas stealth heist game inspired by *Robbery Bob*, built with **React**, **TypeScript**, **Vite**, **Three.js**, **HTML5 Canvas**, **Web Audio API**, and **Supabase**.

Players create a **Grinch-prefixed** account, experience the animated origin backstory with **The Witch** and **Little boy / Grinch**, explore a 3D alpine Christmas street, spend Candy Coins across specialty shops and mini-games, sneak through 15 distinct houses patrolled by Santa guards, and compete on a live global **Net Worth Leaderboard**.

---

## Features

### 1. Account System, Backstory & First-Time Guidance
- **Grinch-Prefixed Username & Password Auth**: Sign up or sign in using a **Grinch** prefix attached to your username (e.g. `Grinch` + `<suffix>`) and a password (minimum 6 characters).
- **Origin Backstory (`IntroStoryScreen`)**: Interactive 5-beat illustrated conversation between **Little boy**, **The Witch**, and **The Grinch**, accompanied by a mysterious minor-key soundtrack and character-modulated Web Speech API narration (with a unified **Sound: ON / OFF** toggle).
  - Plays automatically upon account creation and whenever you sign out and log back in.
  - Skipped automatically when reopening the app with an already active session.
- **First-Time Animated Hand Guide (`GuideHand` & `WhiteGuideWidget`)**:
  - Clean white-background step-by-step instructions with animated hand pointers on the Title Screen, 3D Street, and Round 1.
  - Appears once per account (`hand_guide_seen` saved in Postgres) and does not replay after signing out and signing back in.

### 2. Forced Horizontal (Landscape) Gameplay
- Automatically locks native landscape orientation where supported (`tryLockLandscape` in [`src/utils/orientation.ts`](src/utils/orientation.ts)) and CSS-rotates portrait mobile viewports (`@media (orientation: portrait)`) with remapped touch joystick and camera drag deltas (`mapScreenDelta`) so the game always runs horizontally on phones, tablets, and desktops.

### 3. 3D Alpine Christmas Village (`CityStreetHub`)
- **Sculpted Winter Environment**: Rolling snowy hills, textured cobblestone street, organic snowdrift curbs, snow-blanketed steep-gabled timber cottages on rounded snow islands, glowing colored chimney smoke plumes, multi-tier snow-dusted conifers, Entry Arch spawn (`Santa Claus Village, Finland`), and an animated 3D Santa sleigh with 3 reindeers flying overhead.
- **Street Layout**:
  - **North Side**: All 15 heist houses arranged sequentially in one line (`House #1` through `House #15`).
  - **South Side**: Interactive shops (`Dress Boutique`, `Potion Store`, `Equipment Armory`, `Snacks & Vending`, `Play & Win Arcade`) plus scenic window shops (`Claus Bakery`, `Peppermint Cafe`, `Toy Emporium`, `Winter Hatters`).
- **Live World Entities**: Holiday cars that honk until you clear their lane, strolling townspeople who fall and reroute when bumped, streetlamps, vendor carts, and a live GTA-style corner minimap.

### 4. 15 Stealth Houses (`StealthGameCanvas`)
- **Distinct Home Interiors**: 15 unique multi-room layouts across 3 chapters (e.g. *Gingerbread Cottage*, *Candy Cane Bungalow*, *Frosty Family Home*, *Cozy Chimney Manor*, up to *Grand Gift Mansion*), complete with balconies, kitchens, dining rooms, tartan carpets, squeaky rugs, furniture, and Christmas decor.
- **Patrolling Santa Guards & Security**:
  - All house guards render as **Santa Claus** with 4-way orientation matching their flashlight direction, walking strictly along floor star paths that glow red when Santa approaches.
  - Line-of-sight occlusion respects walls and **openable/closeable doors**.
  - Rotating Santa-cams, linked security switches, laser garlands, Candy Keys, and hiding spots (wardrobes, gift boxes, Christmas trees).
- **Heist Tools & Controls**: Unlimited **Sprint**, **1+ Invisibility Potion** per run (`6s` duration), and **2-finger pinch / Map toggle** to inspect the whole house.

### 5. Play & Win Arcade Mini-Games (`PlayArcadeModal`)
- **🎯 Bullseye Wreath Archery**: Time your shot as the bow reticle sweeps across the target (`+3×` bullseye, `+1.5×` inner ring).
- **❄️ Frozen Ice Tic-Tac-Toe**: Beat the Snow Elf in 3-in-a-row (`2.2×` win, draw refund).
- **🎲 Santa's Golden Dice**: Bet on Snow Low (`1–3`), Merry High (`4–6`), or Lucky `6` (`5×` total).
- **🃏 North Pole Gift Memory**: Match 6 pairs across 12 frosted cards within 11 tries (`2.5×`).
- **🎡 Santa's Candy Prize Wheel**: Spin an 8-wedge prize wheel with multipliers from `0×` up to `5×`.

### 6. Rebalanced Economy & Global Net Worth Leaderboard
- **Gradual Coin Progression**: Level rewards start around **30–54 Candy Coins** in Level 1 (based on level, stars, all-loot, and ghost bonuses, scaled by `Santa Sack Multiplier`) and increase gradually through Level 15.
- **Balanced Street Store Prices**:
  - Gear & Consumables: Candy Skeleton Key (`140`), Extra Invis Potion (`180`), Spiced Hot Cocoa Snack (`240`), Silent Snow Boots (`320`), Candy Magnet Gloves (`360`), North Pole Night Goggles (`420`), Golden Frost Lockpick (`480`).
  - Cosmetics (`280–580`) & Upgrade Tiers (`140–780`).
- **Everywhere Leaderboard (`LeaderboardModal` & `VictoryLeaderboardPreview`)**:
  - Accessible from the Title/Login screen, 3D Street HUD, Gameplay HUD, and automatically embedded inside the Level Complete victory modal.
  - Players are ranked globally by **Net Worth (`coins`)**, then `total_score`, `total_stars`, and `updated_at`.

---

## Controls

| Context | Desktop Keyboard / Mouse | Mobile / Touch |
| :--- | :--- | :--- |
| **Move / Sneak** | `WASD` or `Arrow Keys` | Left Virtual Joystick |
| **Sprint** | Hold `Shift` | Hold `SPRINT` button |
| **Doors / Hide / Enter** | `E` or `Space` (`Enter` on Street) | `HIDE/USE` or `ENTER` button |
| **Invisibility Potion** | `Q` or `F` | `INVIS` button |
| **3D Street Camera** | Drag canvas or `Q` / `C` | Drag canvas |
| **Full-House Map** | Mouse wheel or `Map` button | 2-finger pinch or `Map` button |
| **Pause** | `P` or `Esc` | Pause HUD button |

---

## Tech Stack

- **Frontend**: React `19`, TypeScript `~5.8`, Vite `6`, `lucide-react`
- **3D & 2D Rendering**: Three.js (`^0.188.0`) for the 3D village street; HTML5 2D Canvas for stealth gameplay, characters, and animated story scenes
- **Audio & Speech**: Custom procedural `Web Audio API` synthesizer (`src/utils/stealthAudio.ts`) + Web Speech API character voices
- **Backend / Database**: Supabase (`@supabase/supabase-js`) with Postgres, Row Level Security (RLS), and Deno Edge Functions
- **Testing**: Vitest (`vitest run`)

---

## Project Structure

```text
Santa/
├── .env                          # Public Supabase URL & publishable key
├── index.html                    # Root HTML, Google Fonts & landscape meta tags
├── package.json                  # Scripts & pinned dependencies
├── public/images/                # Loading artworks, widget textures & shop item icons
└── src/
    ├── App.tsx                   # Session lifecycle, screen routing, Supabase sync & global modals
    ├── components/
    │   ├── CityStreetHub.tsx     # 3D winter village street, shops, traffic, citizens & minimap
    │   ├── ClayDioramaScene.tsx  # Studio clay-style backdrop for Home & Story screens
    │   ├── GuideHand.tsx         # Animated tutorial hand pointers & white guide cards
    │   ├── IntroStoryScreen.tsx  # Witch & Grinch origin dialogue + voice/mystery audio
    │   ├── LeaderboardModal.tsx  # Full Net Worth leaderboard & Victory preview widget
    │   ├── LoadingScreen.tsx     # Responsive candy-cane loading screen
    │   ├── PlayArcadeModal.tsx   # 5 Christmas mini-games + step-by-step white help modals
    │   ├── StealthGameCanvas.tsx # 2D Canvas stealth engine, Santa AI, Round 1 guide & Victory summary
    │   └── TitleScreen.tsx       # Homepage with Grinch-prefixed Login/Signup & Play card
    ├── data/
    │   └── levels.ts             # All 15 distinct Christmas home layouts, loot, doors & guard routes
    ├── styles/
    │   └── stealth.css           # Global theme, forced-landscape rules & white widget styling
    ├── types/
    │   └── stealth.ts            # Level, guard, loot, item & save-state TypeScript types
    └── utils/
        ├── canvasArt.ts          # Grinch, Santa guards, catch animation & loot sprites
        ├── cityStreetArt.ts      # 3D alpine cottages, snow mounds, sleigh, cars & shared geometries
        ├── homeInteriorArt.ts    # Tartan carpets, floors, walls, balconies & Christmas decor props
        ├── levelGeometry.ts      # Collision slide, guard vision cones & line-of-sight occlusion
        ├── levels.test.ts        # Solvability, geometry, door occlusion & save recovery test suite
        ├── orientation.ts        # Landscape lock & rotated pointer coordinate helpers
        ├── stealthAudio.ts       # Web Audio synthesizer (festive & mystery modes, SFX, ducking)
        ├── stealthStorage.ts     # Upgrade definitions & LocalStorage save/reset helpers
        └── supabaseClient.ts     # Supabase Auth, Grinch username helper, profile sync & leaderboard queries
```

---

## Supabase Backend & Security Design

1. **Auth & `username-signup` Edge Function** (`verify_jwt: false`):
   - Accepts `{ username, password, grinchName }`, validates format and uniqueness, creates an auto-confirmed Supabase Auth user (`<username>@players.grinchyheist.local`), and inserts the starter row into `public.player_profiles`.
   - Sign-in uses standard `supabase.auth.signInWithPassword` so only the `VITE_SUPABASE_PUBLISHABLE_KEY` (`sb_publishable_...`) is shipped in the browser.
2. **Tables & Row Level Security**:
   - **`public.player_profiles`** (RLS enabled, authenticated owner-only `SELECT` / `INSERT` / `UPDATE` matching `(select auth.uid()) = user_id`): stores private `save_data`, `hand_guide_seen`, `coins`, `total_score`, `total_stars`, and `unlocked_level`.
   - **`public.leaderboard_entries`** (RLS enabled, read-only `SELECT` for `anon` and `authenticated`, zero direct client writes): exposes only public ranking fields (`user_id`, `username`, `grinch_name`, `coins`, `total_score`, `total_stars`, `unlocked_level`, `updated_at`), indexed on `(coins desc, total_score desc, total_stars desc, updated_at asc)`.
   - **`private.sync_player_leaderboard()`**: trigger function in a non-exposed `private` schema that automatically keeps `public.leaderboard_entries` synced whenever `public.player_profiles` changes.

---

## Getting Started

### Prerequisites
- Node.js 18+ and npm
- A Supabase project (already configured in `.env` via `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`, or supply your own project's URL and publishable key in `.env.local`)

### Environment Variables
Create `.env` or `.env.local` in the project root:

```env
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_your_key_here
```

### Install & Run

```bash
# Install dependencies
npm install

# Start the local development server
npm run dev

# Run all 20 automated tests (level solvability, door vision occlusion, collision, save recovery)
npm test

# Type-check and build production bundle into dist/
npm run build

# Preview the production build locally
npm run preview
```
