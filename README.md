# Unstuck

250 everyday business problems in 10 industries, each with its simplest fix. A static website with no database, login or tracking.

## Set up

You need Node.js 22.18 or newer, and Google Chrome for the tests.

```sh
npm install
npm run dev
```

Then open http://localhost:3000.

| Command | What it does |
|---|---|
| `npm run dev` | Runs the site while you work on it |
| `npm run check` | Checks the content, types and code style |
| `npm run build` | Checks the content, then builds the site |
| `npm run start` | Serves the built site |
| `npm run test` | Tests the built site in Chrome. Run `npm run build` first |

## Edit the content

- **Problems, solutions, tools and contact details:** `src/content/content.json`
- **"What you need" lists and AI examples:** `src/content/extras.json`
- **All other text**, such as headings, buttons and messages: `src/content/copy.ts`

Totals are calculated, so never type them in. The build stops with a message if there are not 10 industries, 50 areas and 250 unique problem numbers, or if a kind of fix or shared tool does not exist.

Links to one problem hold its number. If you change a number, older links to it stop working.

## Deploy to Vercel

1. Push the project to a Git repository and import it in Vercel. The default settings are right.
2. Link previews use Vercel's production address. If you add your own domain, set `NEXT_PUBLIC_SITE_URL` to it (for example `https://example.com`) and deploy again.
3. Send yourself the link on WhatsApp to check the preview. WhatsApp can keep an old preview for a while.

## Let search engines in

The site asks search engines not to list it. To change that, set `allowSearchEngines` to `true` in `src/lib/site.ts`. Link previews work either way.

## More

- The preview images use Hanken Grotesk, under the licence in `src/assets/fonts/OFL.txt`
