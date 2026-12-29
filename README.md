# Cozy portfolio website

The source for Cozy's portfolio. It shows selected design and game projects, a short about section, and live Discord activity.

The copy, contact details, and artwork belong to Cozy. If you reuse the project, change them before you publish your own version.

## What you'll find

- A night-time campfire scene that burns higher or lower with Cozy's Discord status
- A project gallery with simple filters, where each project is shown as a real object (cans, a map, stickers, a photo print)
- Longer story pages for some projects, and a pop-up image viewer
- A page that digs down from the night sky through darker and darker soil, with things buried along the way and solid rock at the bottom
- A short about section, a contact postcard and a custom 404 page
- A short summary for AI tools at `/llms.txt`, made from the same words as the pages
- A preview picture for shared links (`public/link-preview.jpg`), and the project itself on story pages
- Custom Discord cards for shared links, made with Components V2 (`src/utils/discord-embed.ts`)
- Recorded sounds for nearly everything you can click, and a fire that crackles for a while when you feed it
- A Discord status note with current activity and Spotify progress
- A night sky that dresses up for Halloween, Christmas and New Year
- Responsive styling, with content kept separate from the design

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

- `src/config/site.ts` holds the name, contact details, and the words on the page.
- The age in `src/config/site.ts` goes up by itself every June 1st, on the visitor's own clock.
- `src/content/projects/` has one Markdown file per project. To add one, put its image in `src/assets/projects/`, copy an existing file, and change the details. `order` sets its place in the gallery, `look` what it's shown as, and `group` its filter.
- `src/content/stories/` has one Markdown file per story page. The file name becomes the address, such as `/stuff/morning-soda`.
- `src/styles/tokens.css` holds the shared colors, fonts, and sizes. Each part of the page has its own stylesheet next to it.
- `src/components/` has one file per part of the page.
- `src/assets/sounds/` holds the recordings, all public domain, with a list of where each one came from. `src/scripts/sounds.ts` decides how they're played.
- `scripts/make-paper.mjs` draws the crumpled paper texture. It only has to run again if you change it.

Astro builds smaller versions of project images for the gallery and keeps the originals for the image viewer.

The status card reads the public [Lanyard API](https://lanyard.rest/) with the Discord account ID from the config. No bot token is needed. Change the ID to show another account.

## Holidays

The date on the visitor's device decides what the sky looks like. `src/utils/calendar.ts` holds the dates, and `src/scripts/holidays/` has one file per holiday, which is only downloaded while it's on.

| Holiday | Dates | Preview |
| --- | --- | --- |
| Halloween | October 25 to November 1 | `/?holiday=halloween` |
| Christmas | December 20 to 26 | `/?holiday=christmas` |
| New Year | December 31 to January 2 | `/?holiday=newyear` |

`/?holiday=none` turns them off, and `/?date=2027-06-01` pretends it's another day, which also changes the age. In the browser console, `holiday('christmas')` switches without reloading and `holiday()` goes back to today. Previews only change what you see yourself.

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
