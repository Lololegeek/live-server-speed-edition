# Live Server SE website

The landing page and documentation for Live Server Speed Edition, built with Next.js (static export), Fumadocs, Tailwind CSS and Radix UI.

```bash
cd website
npm ci
npm run dev     # http://localhost:3000
npm run build   # static site in out/
```

- `app/(home)` is the landing page, its sections live in `components/home`.
- `content/docs` holds the documentation pages (MDX). `meta.json` sets the sidebar order.
- `lib/cli-usage.ts` is generated from `src/cli/help.ts` before each build, so the `--help` text on the site always matches the CLI.

GitHub Pages serves the site from `/<repository>`. The `Website` workflow sets `NEXT_PUBLIC_BASE_PATH` and deploys from `main` once **Settings > Pages > Source** is set to **GitHub Actions**.
