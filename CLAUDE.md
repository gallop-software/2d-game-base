# 2D Game Base: guide for AI edits

A starting point for 2D browser games: PixiJS draws, Rapier does physics, Howler plays sound, tween.js animates, Vite builds. The coin game is a placeholder that uses every part once. No server, no environment variables.

## Where things are

- `src/scenes/`: the flow. `PreloadScene` loads, `MenuScene` starts, `GameScene` is the game (**replace this one**), `GameOverScene` ends.
- `src/objects/`: one class per thing in the game, holding its drawing and its physics body (`Player`, `Coin`).
- `src/systems/`: `InputManager`, `AudioManager`, `PhysicsWorld`, `AssetManager`. Scenes reach them through `this.game`.
- `src/core/`: the frame loop and scene switching. Rarely needs a change.
- `src/ui/`: overlays such as the score. `src/constants.ts`: colors, sizes and speeds.
- `public/assets/`: `sprites/`, `audio/`, `tilemaps/`.

## Rules

- A scene has `enter`, `update(dt)`, `resize(width, height)` and `exit`. **What `enter` makes or subscribes to, `exit` removes.**
- Lay out in `resize`, never once in `enter`: the window can change at any time, and text must fit a phone.
- Numbers go in `constants.ts`, not in a scene.
- Load assets in `PreloadScene` and use them by the key in `ASSETS`.
- In `GameScene.update`, read physics hits after `physics.step()` and before moving a body by hand; the comment there says why.
- Keyboard input only: touch controls are not included. `InputManager` tracks the pointer if you want to add them.

## After an edit

- `npm run build` checks types and builds; `npm run lint` checks style. Play through to the end screen.
- The address in `index.html`, `public/robots.txt` and `public/sitemap.xml` is the demo's. Replace it with the owner's.
- Deploying is in `docs/deploy.md`.
