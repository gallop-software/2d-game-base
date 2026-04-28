# 2D Game Base

A **best-in-class** TypeScript boilerplate for shipping high-quality 2D HTML5 games. Every piece is a production-grade choice rather than a generalist:

| Concern | Library |
| --- | --- |
| Renderer | **PixiJS v8** — industry standard for 2D web games. WebGL/WebGPU, native DPR support, the cleanest text + filter pipeline. |
| Physics | **Rapier (`@dimforge/rapier2d-compat`)** — Rust → WASM, deterministic, faster than matter.js / planck.js. |
| Audio | **Howler.js** — Web Audio + HTML5 fallback, sprite slicing, fades, master volume/mute. |
| Tweens | **tween.js** — small, dependency-free, license-clean. (Swap to GSAP if you have a license.) |
| Build | **Vite** + **vite-plugin-pwa** |
| Language | **TypeScript** with `strict: true` |

A simple top-down "collect the coins" mini-game ships as the placeholder so the project runs immediately. Replace it with your own gameplay — the surrounding scaffolding (scene system, systems, HUD, SEO) is what you keep.

---

## Quick start

```bash
npm install
npm run dev
```

The dev server opens at `http://localhost:5173`. Use **WASD** or **arrow keys** to move, collect all 5 coins, then press **SPACE** / **ENTER** to play again. **M** toggles mute.

### Available scripts

| Script | What it does |
| --- | --- |
| `npm run dev` | Vite dev server with hot reload |
| `npm run build` | Type-check, then bundle to `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run typecheck` | Run `tsc --noEmit` |
| `npm run lint` | Run ESLint over `src/` |
| `npm run format` | Run Prettier over `src/` |

---

## Architecture

```
src/
├── main.ts                       # Async bootstrap: creates Game, switches to PreloadScene
├── constants.ts                  # COLORS, ASSETS, gameplay constants
├── types.ts                      # Shared scene-data types
│
├── core/                         # Engine glue
│   ├── Game.ts                   # PIXI app + systems + scene manager + frame loop
│   ├── Scene.ts                  # Abstract base — extends PIXI.Container; lifecycle hooks
│   └── SceneManager.ts           # Active-scene management with instant transitions
│
├── systems/                      # Reusable subsystems (one per cross-cutting concern)
│   ├── InputManager.ts           # Keyboard + pointer + onPress() helper
│   ├── AudioManager.ts           # Howler wrapper with synth fallback
│   ├── PhysicsWorld.ts           # Rapier wrapper: bodies, colliders, collision events
│   └── AssetManager.ts           # PIXI.Assets wrapper
│
├── scenes/                       # Game flow
│   ├── PreloadScene.ts           # Loads assets, shows progress bar, hands off to Menu
│   ├── MenuScene.ts              # Title + Start button
│   ├── GameScene.ts              # The placeholder mini-game (REPLACE THIS)
│   └── GameOverScene.ts          # End screen + restart
│
├── objects/                      # Per-entity classes (Pixi display + Rapier body)
│   ├── Player.ts
│   └── Coin.ts
│
├── ui/                           # Persistent UI overlays
│   └── HUD.ts
│
└── utils/
    └── math.ts                   # clamp, lerp, randRange, randInt
```

### How a frame runs

1. PIXI's ticker fires.
2. `Game` reads `deltaMS / 1000`, calls `TWEEN.update()` and `SceneManager.update(dt)`.
3. The active scene's `update(dt)` reads input, steps physics (`physics.step()`), syncs sprites to bodies, drains collision events, and emits scene transitions.
4. PIXI renders the stage.

### How resize works

Every scene gets a `resize(width, height)` hook. PIXI's `resizeTo: window` automatically resizes the canvas; `Game` listens for `window.resize` and calls `SceneManager.resize(...)`, which forwards to the active scene. Each scene re-positions its content based on the new dimensions — so menus stay centered, the game world fills the viewport, and the HUD anchors stay correct on any screen size, including live window resizes.

---

## Customization guide

### Replace the placeholder game

Open `src/scenes/GameScene.ts`. Delete its body and write your own. Keep the lifecycle shape (`enter`, `update`, `resize`, `exit`) — the SceneManager handles transitions through it.

### Add a new scene

1. Create `src/scenes/MyScene.ts` extending `Scene` from `core/Scene.ts`.
2. From any scene, call `this.game.scenes.switch(MyScene, optionalData)`.

### Add new assets

```ts
// In PreloadScene.enter():
await this.game.assets.loadMap({
  player: 'assets/sprites/player.png',
  coin:   'assets/sprites/coin.png',
}, (p) => this.setProgress(p));

await this.game.audio.register(ASSETS.audio.pickup, 'assets/audio/pickup.wav');
```

Drop binary files into `public/assets/{sprites,audio,tilemaps}/` — Vite serves the `public/` tree at `/`.

### Add a physics body

```ts
const body = this.game.physics.createDynamicBody(x, y);
const collider = this.game.physics.createBoxCollider(body, halfW, halfH);
// each frame: this.game.physics.step(); then read body.translation()
```

For overlap-only (no collision response), pass `sensor=true`. Use `physics.drainCollisions((a, b) => ...)` to react to contact-start events.

### Build for production

```bash
npm run build
```

Outputs static files to `dist/` ready to deploy to **Netlify**, **Vercel**, **GitHub Pages**, **Cloudflare Pages**, or any static host. The `base: './'` setting in `vite.config.ts` makes the build portable across path prefixes. PWA service worker and manifest are generated automatically.

---

## SEO

Canvas content is invisible to crawlers, so SEO lives entirely in the HTML shell.

To rebrand for your game, edit:

| File | What to change |
| --- | --- |
| `index.html` | `<title>`, `<meta name="description">`, `<meta name="keywords">`, `og:*`, `twitter:*`, `<link rel="canonical">`, JSON-LD `VideoGame` block, `.sr-only` `<h1>` and feature list |
| `public/manifest.webmanifest` | `name`, `short_name`, `description`, `theme_color` |
| `public/sitemap.xml` | Replace `https://example.com/` with your real domain |
| `public/robots.txt` | Replace the `Sitemap:` URL |
| `vite.config.ts` (PWA block) | `name`, `short_name`, `description`, theme/background color |
| `public/favicon.svg` | Your real icon |
| `public/og-image.png` | A 1200×630 social-card image (not included — add your own) |

After deploying, run **Lighthouse** in Chrome DevTools — the SEO and PWA scores should be ≥ 95.

---

## Why these choices?

- **PixiJS over Phaser:** Phaser is a great generalist; PixiJS is what the highest-quality shipped 2D web games use. Better text, better batching, native high-DPI, smaller perf overhead. The tradeoff is that you compose your own systems on top — which is what this boilerplate already does for you.
- **Rapier over matter.js:** Faster, deterministic (great for replays/networking), better continuous collision detection, modern API. Heavier WASM payload, but worth it.
- **Howler over `@pixi/sound`:** More features (sprite slicing, ducking, 3D pan), wider production use.
- **tween.js over GSAP** by default: license-clean and zero-dependency. Swap to GSAP if you have a license — it's the gold standard.

---

## License

MIT
