# Cozy portfolio website

The source for Cozy's portfolio. It shows selected design and game projects, a short about section, and live Discord activity.

The copy, contact details, and artwork belong to Cozy. If you reuse the project, change them before you publish your own version.

## What you'll find

- An animated landing page with rotating headlines
- A searchable project gallery and fullscreen image viewer
- About, project-process, and contact sections
- A Discord status card with current activity and Spotify progress
- Responsive styling, with content and design settings in one file

## Technology

Astro, TypeScript, and Astro's Cloudflare adapter.

## Run locally

Install Node.js and Bun, then run:

```sh
bun install
bun run dev
```

Open the local URL Astro prints. For a production build:

```sh
bun run build
bun run preview
```

Run the tests with `bun run test`.

## Make it your own

`src/config/site.ts` holds the name, copy, projects, colors, fonts, spacing, and animation timing. Put new project images in `src/assets/projects/` and add matching entries to the projects list in that file. Astro builds smaller versions for the gallery and keeps the originals for the fullscreen viewer.

The status card reads the public [Lanyard API](https://lanyard.rest/) with the Discord account ID from the config. No bot token is needed. Change the ID to show another account.

## Cloudflare

Deployment uses a Cloudflare Worker. `wrangler.jsonc` sets the worker entry, static assets, and the `SESSION` KV binding that Astro sessions use.

To try it in the Workers runtime locally:

```sh
bun run dev:cloudflare
```

To deploy, sign in with `npx wrangler login`, then run:

```sh
bun run deploy
```

Wrangler may ask to create the `SESSION` KV namespace on the first deploy. The [Astro Cloudflare deployment guide](https://docs.astro.build/en/guides/deploy/cloudflare/) has details.
