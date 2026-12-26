<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

# Personal · New Tab

Read this file first. It is the agent briefing for topic, goal, and structure. Human install steps live in [README.md](README.md).

## Topic and goal

This repo is a personal glassmorphism New Tab page. It is a daily start page with search, shortcuts, clock and weather, appearance settings, live Iranian market quotes, and a few self-contained tools.

The product has two runtimes from one Next.js App Router + TypeScript codebase:

- Web: `npm run dev` / `npm start` at `http://localhost:3000`
- Chromium extension: `npm run build:extension` writes an unpacked Manifest V3 New Tab package to `dist-extension/`

## Architecture

`app/page.tsx` renders `components/NewTabApp.tsx`. That client coordinator owns settings, shortcuts, weather, theme, and modals, then composes page sections.

`lib/runtime.ts` detects `web` vs `extension` by checking `chrome.runtime.id`.

- Storage goes through `lib/storage/index.ts`: `localStorage` on web, `chrome.storage.sync` in the extension. Keys live in `lib/storage/keys.ts`.
- Web calls that need CORS go through `app/api/*`. The extension fetches declared hosts directly.
- `scripts/build-extension.mjs` temporarily moves `app/api` aside, runs `next build` with `BUILD_TARGET=extension`, then copies `out/` plus `extension/manifest.json` into `dist-extension/`. Chrome rejects names that start with `_`, so the script rewrites `/_next/` to `/next/` and strips leading underscores from reserved export paths.

```mermaid
flowchart TD
  NewTabApp --> Runtime
  Runtime --> WebStorage
  Runtime --> ExtensionStorage
  Runtime --> WebProxy
  Runtime --> ExtensionFetch
  WebProxy --> ExternalApis
  ExtensionFetch --> ExternalApis
```

External APIs currently used: Open-Meteo weather/geocoding, MyMemory translate, Spotify oEmbed, TGJU market JSON, and Nobitex BTC fallback.

## UI map

- Background: `components/background/BackgroundLayers.tsx`, `components/CanvasBackground.tsx`
- Search: `components/search/SearchHero.tsx` also hosts `components/market/MarketTicker.tsx`
- Side panels: `components/shortcuts/QuickLinks.tsx`, `components/info/InfoPanel.tsx`
- Settings: `components/settings/`
- Tools: register in `components/tools/registry.tsx`. Current tools are JSON Studio, Translator, and Spotify. Each tool owns its UI and persistence.
- Shared primitives: `components/ui/` (`Modal`, `Button`, `Input`, `Select`, `Textarea`, `Field`, `Chip`, `Toggle`, `Panel`)

Market quotes: USD and 18k gold in toman, Brent oil and Bitcoin in USD. Parser is `lib/market/tgju.ts`. Cache TTL is 60 seconds. Minimized state is stored under `nt_market_ui`.

## Directory map

```
app/                 Next.js routes, layout, globals, web API proxies
components/          New Tab UI sections, tools, and primitives
lib/                 Runtime, storage, settings, weather, market, tools helpers
extension/           Manifest V3 source copied into dist-extension/
scripts/             Extension build
public/              Fonts, favicons, extension icons
tests/               Vitest coverage in tests/foundation.test.ts
```

## Working rules

- Keep extension permissions least-privilege. Add a host to both `host_permissions` and CSP `connect-src` in `extension/manifest.json`.
- Manifest V3 forbids `'unsafe-inline'` in `script-src`. The extension build extracts Next.js inline scripts into `dist-extension/inline/`.
- Do not restore SignalR or add all-urls access.
- Keep tools modular: UI in `components/tools/`, helpers in `lib/tools/`, registration in the registry.
- Persist user state with keys from `lib/storage/keys.ts`. Do not invent ad-hoc storage names.
- After UI or layout changes, verify the page in the browser. After logic changes, run `npm test` and `npm run lint`.
- Do not edit the Next.js generated blocks at the top of this file.
