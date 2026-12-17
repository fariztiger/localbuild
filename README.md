# LocalDoc

This repository contains the LocalDoc browser-only PDF and image tools, plus a small Vite download-page shell that was included in the original ZIP.

## Application

The production app is in [`localdoc/`](./localdoc/). It is an Astro static site with EN/BM routes and PDF tools that run locally in the browser. No files are uploaded to a server.

```bash
cd localdoc
npm ci
npm run dev       # http://localhost:4321
npm test          # unit tests
npm run typecheck
npm run build     # static output in localdoc/dist/
```

## Deploy to Vercel

Configure the Vercel project with **Root Directory** `localdoc`, the **Astro** framework preset, build command `npm run build`, and output directory `dist`. No environment variables are required; `SITE_URL` can optionally be set to a custom production URL.

See [`localdoc/README.md`](./localdoc/README.md) for architecture, tool coverage, known limitations, and deployment notes.
