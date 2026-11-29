# Cozy — Portfolio Website

The source code for Cozy's portfolio: a responsive site for exploring selected design and game projects, learning about the creator, and seeing their live Discord activity.

> The copy, contact information, and artwork in this repository belong to Cozy's portfolio. If you reuse the project, personalize these before publishing your own version.

## What you'll find

- An animated landing page with rotating headlines
- A searchable project gallery with a fullscreen image viewer
- About, project-process, and contact sections
- A live Discord status and activity card, including Spotify playback progress
- Responsive styling and centralized content and design settings

## Technology

Built with [Astro](https://astro.build/), TypeScript, and Astro's Cloudflare adapter.

## Run locally

Install [Node.js](https://nodejs.org/) and npm, then run:

```sh
npm install
npm run dev
```

Open the local URL printed by Astro. To build or preview the production version:

```sh
npm run build
npm run preview
```

## Make it your own

Update [`src/config/site.ts`](src/config/site.ts) to change the site's identity, copy, projects, assets, colors, typography, layout, widget appearance, and animation settings. Add your project images to `public/projects/` and update the project entries in the config.

The Discord activity card uses the public [Lanyard API](https://lanyard.rest/) and the Discord account ID in the config. It does not require a bot token. Replace the ID to display a different account's activity.

## Deploy

This project uses Astro's Cloudflare adapter. Configure a Cloudflare deployment for your account, including the `SESSION` KV binding used by Astro sessions, then follow the [Astro Cloudflare deployment guide](https://docs.astro.build/en/guides/deploy/cloudflare/).
