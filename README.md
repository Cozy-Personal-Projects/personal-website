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

Install Node.js 22.23.4 or newer, then run:

```sh
npm install
npm run dev
```

Open the local URL Astro prints. For a production build:

```sh
npm run build
npm run preview
```

Run the tests with `npm test` and the type check with `npm run check`.

## Make it your own

`src/config/site.ts` holds the name, copy, projects, colors, fonts, spacing, and animation timing. Put new project images in `src/assets/projects/` and add matching entries to the projects list in that file. Astro builds smaller versions for the gallery and keeps the originals for the fullscreen viewer.

The status card reads the public [Lanyard API](https://lanyard.rest/) with the Discord account ID from the config. No bot token is needed. Change the ID to show another account.

## Cloudflare

Deployment uses a Cloudflare Worker. `wrangler.jsonc` sets the worker entry and static assets. Sessions are off in `astro.config.mjs`, so no KV namespace is needed.

To try it in the Workers runtime locally:

```sh
npm run dev:cloudflare
```

To deploy, sign in with `npx wrangler login`, then run:

```sh
npm run deploy
```

The [Astro Cloudflare deployment guide](https://docs.astro.build/en/guides/deploy/cloudflare/) has more on Workers builds and bindings.
