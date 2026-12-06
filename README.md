# AERON Motors — Interactive 3D GT Studio & Vehicle Platform

An original digital automotive flagship built around the **AERON GT** electric grand tourer, combining a real-time customizable Three.js 3D configurator, multi-environment PBR lighting studio, scroll-synchronized cinematic presentation, head-to-head lineup comparison platform, and persistent configuration management.

---

## Key Features

- **Real-Time 3D Vehicle Customization**:
  - **Exterior Paint (6 Finishes)**: Dynamically modifies PBR `MeshPhysicalMaterial` base color, metallic flake factor, surface roughness, and clearcoat depth (*Titanium Silver*, *Obsidian Stealth Matte*, *Abyssal Midnight*, *Verde Monza*, *Solaris Copper*, *Alabaster Pearl*).
  - **Swappable 3D Wheel Architectures (3 Models)**: Replaces the actual 3D wheel geometry, rim diameter (20" vs. 21" low-profile sidewall), and spoke construction (*Sport 20" Turbine*, *Forged Split-5 21"*, *Carbon-Blade Track 21"*), exposing cross-drilled ventilated rotors and fixed multi-piston brake calipers.
  - **Cockpit & Interior Upholstery (4 Packages)**: Modifies the 3D sport bucket seats, lateral bolsters, contrast stitching, center console inlay, and cabin ambient light strips (*Obsidian Black*, *Saddle Cognac*, *Chalk Ivory*, *Corsa Slate & Crimson*).
  - **Performance & Aero Suites (3 Calibrations)**: Adjusts chassis ride height, brake caliper finish, front carbon dive canards, and swaps the flush deployable rear decklid lip for a swan-neck carbon GT wing (*Standard*, *Dynamic S*, *Track Carbon*).
  - **Interactive Hardware Controls**: Articulated dihedral coupe doors, deployable active rear aero, matrix LED headlights / full-width OLED taillight intensity, and turntable auto-orbit.
- **Three Calibrated Lighting Environments**:
  - **Studio**: Architectural dark pavilion with `RoomEnvironment` IBL reflections, overhead light strips, and softbox `RectAreaLight` highlights.
  - **Daylight**: High-key limestone courtyard with directional solar shadows and sky/ground hemisphere bounce.
  - **Night**: Midnight showcase with cool moonlight rim, warm architectural amber accent, illuminated cabin blades, and headlight ground projection.
- **Dynamic Pricing & Telemetry Engine**:
  - Calculates estimated vehicle total in Kenyan Shillings (`KSh`), WLTP range impact, curb weight deltas, and acceleration figures directly from `src/data/vehicles.ts`.
- **Cinematic Presentation Tour**:
  - Four engineering chapters (*01. Aerodynamic Sculpture*, *02. Forged Unsprung Precision*, *03. Matrix Blade Illumination*, *04. Driver-Centric Cockpit*) with optional `IntersectionObserver` scroll-sync that glides the camera, switches lighting scenes, opens doors, and deploys aero.
- **Lineup Comparison & Persistence**:
  - Side-by-side comparison matrix pitting the live-configured **AERON GT** against the **AERON S4** executive sedan and **AERON X7** performance SUV.
  - Save, reload, delete, export as JSON spec sheets, or share configurations via URL hash (`#build=...`) backed by `localStorage`.

---

## Architecture Overview

```
src/
├── types/configurator.ts          # Strict TypeScript domain contracts
├── data/vehicles.ts               # Vehicle lineup, options catalog, pricing & range calculator
├── three/
│   ├── textures.ts                # Procedural CanvasTexture generators (carbon weave, tire tread, rotors, cockpit UI, contact shadow)
│   ├── buildWheels.ts             # Lathe tire/barrel + cross-drilled rotor + 6-piston caliper + 3 swappable 3D rim builders
│   ├── buildInterior.ts           # Sport bucket seats, curved telemetry display, floating console, flat-bottom steering wheel
│   └── buildAeronGT.ts            # Parametric lofted BufferGeometry body panels, wheel-arch cutouts, articulated doors, glasshouse & aero
├── components/
│   ├── AeronViewport3D.tsx        # Imperative Three.js WebGL lifecycle, RoomEnvironment IBL, Software-GL guard & render-on-demand loop
│   ├── ViewportBottomDock.tsx     # Collapsible HUD dock for camera presets, environments & vehicle hardware toggles (shortcut: H)
│   ├── ConfiguratorRail.tsx       # Tabbed customization controls + persistent KSh configuration summary
│   ├── CinematicChapters.tsx      # Scroll-synchronized 4-chapter engineering presentation
│   ├── ComparisonSection.tsx      # 3-model lineup showcase & live head-to-head specification matrix
│   ├── SpecificationsSection.tsx  # 4-quadrant live engineering dossier
│   └── SavedBuildsDrawer.tsx      # Slide-over build manager, localStorage persistence, shareable links & JSON export
└── App.tsx                        # Root layout, URL hash hydration & state orchestration
```

---

## Setup & Local Development

### Prerequisites
- Node.js `>= 20.x`
- npm `>= 10.x`

### Installation & Running
```bash
npm install
npm run dev
```
The development server runs on `http://localhost:3000`.

### Environment Configuration
Copy `.env.example` to `.env` if deploying behind custom runtime variables:
```bash
cp .env.example .env
```
No external API keys are required to run the 3D configurator, comparison matrix, or build persistence locally.

---

## Asset Licensing & Zero-External-Asset Strategy

- **3D Vehicle & Procedural Materials**: 100% original parametric `BufferGeometry`, `ExtrudeGeometry`, `LatheGeometry`, and HTML5 `CanvasTexture` assets generated locally at runtime. There are no third-party `.glb` models, `.hdr` files, or external CDN texture dependencies, guaranteeing zero 404s and zero third-party model redistribution restrictions.
- **Lineup Photography**: Custom studio assets for the `AERON S4` and `AERON X7` comparison cards are stored locally under `src/assets/images/` and bundled cleanly via Vite.

---

## Verification & Testing

Run TypeScript type-checking and production bundle verification:
```bash
npm run lint
npm run build
```

Manual interactive verification checklist:
1. Orbit, zoom, and test all 6 camera presets (`3/4 Hero`, `Profile`, `Front`, `Rear`, `Cockpit`, `Overhead`).
2. Switch all 6 exterior paints, 3 wheel architectures, 4 interior trims, and 3 performance packages, confirming real-time 3D mesh/material updates and exact KSh total recalculation.
3. Toggle `Doors`, `Aero`, `Lights`, `Orbit`, and `Studio / Daylight / Night` environments.
4. Scroll through the 4 Cinematic Presentation chapters and verify camera/environment transitions (plus `Auto-Sync Off` override).
5. Save a configuration, reload the page, restore from the Saved Builds drawer, copy a shareable `#build=` URL, and export a JSON build spec.

---

## Production Build & Deployment

```bash
npm run build
npm run preview
```
Deploy the generated `dist/` static bundle to any modern static host or container platform (Cloud Run, Vercel, Netlify, Cloudflare Pages). Ensure `vite.config.ts` copies `src/assets` into `dist/src/assets` (already configured).

---

## Performance Considerations

- **Render-on-Demand Scheduler**: The WebGL canvas does not spin an idle 60fps loop when static; frames render only on mount, user orbit, window resize, option change, or active damped transitions (doors, wing, camera glide).
- **Software WebGL Guard**: Detects software rasterizers (`SwiftShader`, `llvmpipe`, `WARP`) via `WEBGL_debug_renderer_info`, caps pixel ratio to `1.0`, skips expensive multi-pass `RectAreaLight` / shadow maps, and paces draws with WebGL2 `fenceSync` (`afterDraw`) so headless or low-power devices stay responsive.
- **Zero-GC Render Loop**: Reusable `THREE.Vector3` targets are pre-allocated at module scope, and all geometries/materials/textures are disposed cleanly on unmount or wheel swap.
- **No `backdrop-filter` Over WebGL**: UI overlays use crisp solid/alpha-tinted surfaces without CSS `backdrop-blur` over the canvas to prevent compositor stalls.

---

## Known Limitations

- The `AERON GT` is the interactive real-time 3D vehicle in this release; `AERON S4` and `AERON X7` are presented as studio-photographed lineup comparison models.
- Pricing in `KSh` is illustrative concept valuation managed in `src/data/vehicles.ts` rather than live dealer inventory pricing.
- Saved builds are persisted locally in browser `localStorage` and via shareable `#build=` URL hashes without server-side account sync.
