# Tangent

[Tangent](https://codingatmyjob.github.io/) is my cybersecurity and data science portfolio, built with Astro and hosted on GitHub Pages.

## Local development

With Node.js 24:

```sh
npm ci
npm run dev
```

Open [localhost:4321](http://localhost:4321). Run `npm run lint` and `npm test` before pushing. `npm run build` writes the site to `dist/client/`; `npm run preview` serves that build locally and shows its UTC build time in the sidebar.

## Editing content

- See [Publishing an article manually](./PUBLISHING-ARTICLES.md) for the HTML template, catalog metadata, asset locations, and publishing checklist.
- Edit homepage highlights in [index.astro](./src/pages/index.astro), the intro in [PortfolioIntro.astro](./src/components/PortfolioIntro.astro), and sidebar pages in [public/sidebar](./public/sidebar/).
- Homepage article graph previews use the center color of the article cover background, a contrasting border, and stay within the viewport.
- The homepage, catalogs, articles, and About Me share the same content width. Status Hub spans the available viewport width with the same side insets and places Home and Share alongside its title. All use the same gap below the header.
- Catalog search suggests matching titles after a short pause. Selecting a suggestion fills the search field and filters the catalog without opening the article.
- Custom dropdowns in the catalog and article demos open flush against their button or search field and share the same border styling.
- Browser-tab, Apple touch, and Android install icons switch to light or dark assets according to `prefers-color-scheme`, independently of the site theme toggle. A custom browser toolbar theme may not change that preference. Home-screen icons may remain on the variant selected when the site was installed; launchers do not consistently refresh installed icons when the system theme changes.
- Dark mode uses a deep navy background. Light mode pairs a cool blue page gradient with warm off-white article cards and a neutral intro panel. Homepage accent labels use muted blue in light mode and the logo orange in dark mode. A sparse layer of slowly falling digits is hidden when reduced motion is enabled.
- Article fields and dropdowns use the catalog control bar's field background colors. Catalog and article controls use shared hover and selection styles with theme-specific colors. Article header buttons are transparent at rest. The back-to-top button keeps its hover color without lifting when reduced motion is enabled.

## Deploying

Run [Deploy Production](./.github/workflows/deploy-production.yml) from `main` to replace the published site and its generated sitemap.

## Voting

Voting uses a [Cloudflare Worker](./workers/votes/) and D1. When voting is enabled, production deploys the Worker and applies pending D1 migrations before publishing the site. New articles need no database setup.

**Production setup**

1. For a fresh install, run `npx wrangler@4 login` and `npx wrangler@4 d1 create tangent-votes` from `workers\votes`. Set `database_id` and `ALLOWED_ORIGIN` in [wrangler.toml](./workers/votes/wrangler.toml), then run `npx wrangler@4 d1 migrations apply tangent-votes --remote` and `npx wrangler@4 deploy`.
2. In GitHub's `production` environment, restrict deployments to `main`. Set `CLOUDFLARE_ACCOUNT_ID` as a variable and `CLOUDFLARE_API_TOKEN` as a secret scoped to that Cloudflare account with both **Workers Scripts: Edit** and **D1: Edit** permissions. Wrangler queries D1's migration history even when no migrations are pending.
3. Set `PUBLIC_VOTES_API_URL` to the public HTTPS endpoint ending in `/votes`, then run **Deploy Production**. Leave it unset to disable voting.

**Local testing**

Start the Worker in PowerShell from the repo root:

```powershell
Set-Location workers\votes
npx wrangler@4 d1 migrations apply tangent-votes --local
npx wrangler@4 dev --ip 127.0.0.1 --port 8787 --var ALLOWED_ORIGIN:http://localhost:4321
```

In another terminal at the repo root, start or restart Astro with the local endpoint:

```powershell
$env:PUBLIC_VOTES_API_URL = 'http://127.0.0.1:8787/votes'
npm run dev
```

Open `http://localhost:4321` to match the configured origin.
