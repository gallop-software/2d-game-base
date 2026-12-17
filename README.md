# 2D Game Base

[![2D Game Base](public/screenshot.jpg)](https://2d-game-base.gallop.software)

Start your 2D browser game with the hard parts already done: drawing, physics, sound, input and screens, all working together in a small game you can play now and replace piece by piece.

**Demo:** [2d-game-base.gallop.software](https://2d-game-base.gallop.software)  
**Repository:** [github.com/gallop-software/2d-game-base](https://github.com/gallop-software/2d-game-base)  
**Category:** 2D Game Starter  
**Type:** Game  
**Stack:** PixiJS  
**Style:** Dark, Minimal  
**Industry:** Entertainment  
**License:** MIT

## Why start here

An idea for a game is quick. The week before you can try it is not: a loop that keeps time, a window that resizes, sound that starts when the browser allows it, and physics that agrees with the picture.

2D Game Base has done that week. It comes with a tiny game, five coins and a square that collects them, whose only job is to show every part working. Swap it for yours.

> Skip the setup. Make the game.

## Features

- **Fast drawing**: PixiJS draws with the graphics card and stays sharp on high-density screens
- **Real physics**: bodies, sensors and collisions from Rapier
- **Sound**: effects and music with volume and mute, and a sample pickup sound
- **Smooth motion**: easing and tweens ready to use
- **Keyboard and pointer**: arrow keys, WASD and the mouse, read in one place
- **Screens that flow**: loading, menu, game and game over, each in its own file
- **Any window size**: every screen lays itself out again when the window changes
- **Install and play offline**: players can add the game to their home screen
- **Built to be found**: title, share picture and structured data, because search engines cannot read a canvas
- **Made for AI**: notes in the project tell Gallop where each part goes

It reads the keyboard and the mouse. Touch controls for phones are not included, because every game needs its own: ask for the ones yours needs.

## Games it suits

- **Arcade**: dodge, collect and survive
- **Platformers**: gravity and jumping on the physics that is already there
- **Puzzles**: drag, drop and match
- **Top-down adventures**: rooms, enemies and things to pick up

## Make it yours with AI

Open the project in [Gallop](https://gallop.software) and say what you want. Start here:

```prompt
Turn the coin game into a platformer. Add gravity, a jump, five platforms and a
door that ends the level.
```

```prompt
Make this a space shooter. I move left and right, I fire with space, and waves of
enemies come down faster each time. Draw everything in code for now.
```

```prompt
I put my sprites in the sprites folder. Use them for the player and the coins, and
animate the player when it moves.
```

```prompt
Add touch controls for phones: a joystick on the left and one button on the right.
```

Gallop does well here because the project tells it how: one file a screen, one file a thing in the game, and the numbers in one place.

## Get started

1. [Download Gallop](https://gallop.software/download), free for Mac and Windows
2. Open **Actions**, choose **2D Game Base** and use the template
3. Start it, collect the coins, then tell Gallop about your game

When you are ready, ask Gallop to put it online. It is a set of plain files with no keys to set up, so Cloudflare or Vercel can host it. [The deployment guide](docs/deploy.md) covers every step.

## Technologies

### Frontend (Runtime)

A current, widely used stack, so any developer or AI can pick it up.

- **PixiJS** `8.18` - the drawing
- **Rapier 2D** `0.14` - the physics
- **Howler.js** `2.2` - the sound
- **tween.js** `25` - the motion
- **TypeScript** `5.9` - safer changes
- **Vite** `5.4` with a PWA plugin - the build and offline play

### Hosting

- **Cloudflare Workers** static assets, or Vercel

## License

MIT. Use it for your own project or for a client. See [LICENSE](LICENSE).

Made by [Gallop](https://gallop.software) and [Chris Baldelomar](https://github.com/webplantmedia).
