# Deploy

How to put your game online. It is the reference, for you and for your AI assistant. In Gallop, connect your host in the Publish view and ask the AI to follow this page.

## Put your own address in

The demo's address is written into the page for search engines. Replace `https://2d-game-base.gallop.software` with your own address in `index.html`, `public/robots.txt` and `public/sitemap.xml`, or Google will credit your game to the demo.

## Deploy to Cloudflare Workers

2D Game Base ships Cloudflare-ready — the build output is served as static assets straight from Cloudflare's edge.

**Step 1 — Connect Cloudflare in the Publish view** (`Cmd+6`). Once saved, the editor puts your Cloudflare credentials (`CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`) into the terminal environment and makes them available to the AI chat. Wrangler reads those variables automatically, which means **nobody has to run `npx wrangler login`, and no token is ever pasted into a file.**

**Step 2 — Paste this prompt into the AI chat:**

```
Deploy this game to Cloudflare Workers. My Cloudflare account is already
connected, so CLOUDFLARE_API_TOKEN and CLOUDFLARE_ACCOUNT_ID are in the
terminal environment — do not run `wrangler login`.

Please:
1. Push my latest changes to GitHub
2. Run `npm run cf:deploy` to build and create the Worker
3. Tell me the live URL when it's done
```

That's the entire first deploy — there's nothing to fill in, because a static game has no secrets. It takes a couple of minutes.

**Step 3 — Follow-up prompts** for anything after the first deploy:

```
Deploy my latest changes to Cloudflare
```

```
Rename my Cloudflare Worker to my-game and redeploy
```

```
My game loads on Cloudflare but the audio 404s — check the asset paths
```

**If a prompt fails,** paste the error back into the chat. The most common cause is a Cloudflare account that isn't connected yet, so wrangler has no credentials — the AI can diagnose that from the error text.

### Reference: How the Cloudflare Deployment Works

Everything below is **reference material for your AI assistant** — what files Cloudflare needs, which ones get generated, and what has to change when you rename things. You don't need to read or run any of it yourself; the prompts above cover the whole process. It's here so the AI has accurate ground truth, and so you have something to point at if a deploy goes wrong.

#### The Two Kinds of Cloudflare Files

**If you forked or generated this repo, every config file already exists — you do not create any of them.**

**1. Config files — already in the repo, keep them**

| File              | What it does for Cloudflare                                                                                                                              |
| ----------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `wrangler.jsonc`  | The Worker manifest. Names the Worker and points at `dist/`. There is no `main` entry — this is an **assets-only Worker**, so no server-side code runs.     |
| `public/_headers` | Cache-control rules that ship inside the build. Vite's fingerprinted bundles get immutable caching; the plain-named game assets revalidate instead.        |
| `package.json`    | Holds the `cf:*` scripts plus `wrangler` as a devDependency.                                                                                              |

**2. Build output — generated, never committed**

| Path         | Created by                                                   |
| ------------ | ------------------------------------------------------------ |
| `dist/`      | `npm run build` — the static site `wrangler.jsonc` points at |
| `.wrangler/` | Wrangler's local state and cache                             |

Both are already gitignored. `dist/` does not exist until you build, which is why `cf:deploy` and `cf:preview` always run the build first.

#### The Deployment Sequence

This is what the AI runs on your behalf:

```bash
npm run cf:deploy    # build + deploy — creates the Worker on first run
```

No `wrangler login` step is needed: connecting Cloudflare in the editor already put `CLOUDFLARE_API_TOKEN` in the environment, and wrangler picks it up automatically. If your account can't be inferred from the token, also set `CLOUDFLARE_ACCOUNT_ID`. Wrangler ships as a dev dependency, so `npx` runs the local copy — no global install needed.

**Names must match.** The `name` in `wrangler.jsonc` must equal the Worker's actual name in your Cloudflare dashboard. If a Git-connected deploy created it under a different name, update `wrangler.jsonc` to match.

#### Renaming the Worker

`wrangler.jsonc` ships with the Worker named `2d-game-base`. Change the single `name` field to rename it — nothing else in the repo references it:

```jsonc
{
  "name": "your-game-name" // ← the Worker name
}
```

#### Git-Connected Builds

If you connect the repo in the Cloudflare dashboard instead of deploying from your machine:

- **Build command:** `npm run build`
- **Deploy command:** `npx wrangler deploy`

Custom domains live under the Worker's **Settings → Domains & Routes**.

#### Single-Page Routing

`not_found_handling` is set to `single-page-application`, so any URL that doesn't match a file returns `index.html` instead of a 404. That's what you want for a canvas game with client-side screens, but it does mean a mistyped path loads the game rather than erroring.

#### Quick Reference

| Command              | What it does                                                                   |
| -------------------- | ------------------------------------------------------------------------------ |
| `npm run cf:build`   | Type-check and build the static site into `dist/`                              |
| `npm run cf:preview` | Build, then run the real Workers runtime locally                               |
| `npm run cf:deploy`  | Build and deploy to Cloudflare                                                 |
| `npm run cf:upload`  | Build and upload a new Worker version without making it live (staged rollouts) |

## Deploy to Vercel

Connect your Vercel account in the Gallop AI Editor, then paste this into the AI chat:

```
Deploy this game to Vercel. My Vercel account is already connected.

Please:
1. Push my latest changes to GitHub
2. Link this project to Vercel and deploy it to production
3. Tell me the live URL when it's done
```

Vercel detects Vite automatically — build command `npm run build`, output directory `dist`. It redeploys every time you push, so from here on your changes go live by asking the AI to push them.

Congratulations! Your game is now live to the world. Share your new URL and start growing your audience. Ready for a custom domain? See [Vercel's domain setup guide](https://vercel.com/docs/projects/domains).
