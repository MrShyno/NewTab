# Personal · New Tab

Glassmorphism New Tab built with Next.js and TypeScript. It runs as a website first, then as a Chromium Manifest V3 extension.

Agents should read [AGENTS.md](AGENTS.md) first for the product goal, dual web/extension architecture, and directory map.

## Web app

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Production web server:

```bash
npm run build
npm start
```

## Chromium extension

```bash
npm run build:extension
```

1. Open `chrome://extensions`
2. Enable Developer mode
3. Load unpacked
4. Select the `dist-extension` folder
5. Open a new tab

The extension uses `chrome.storage.sync` and least-privilege host permissions for weather, geocoding, translation, and Spotify.

Tools are registered in `components/tools/registry.tsx`. Each tool owns its UI and persistence.

## Tests

```bash
npm test
npm run lint
```
