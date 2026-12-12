# Publishing an article manually

Every published article needs **one HTML file** in [`public/articles/`](./public/articles/) and **one matching metadata entry** in [`src/data/articles.js`](./src/data/articles.js). The HTML supplies the article body; the metadata supplies the catalog card and page metadata. You do not need to create an Astro route for each article.

## 1. Write the HTML

Keep unfinished HTML in [`drafts/`](./drafts/). When it's ready, move it to `public/articles/<slug>.html`. Use a unique lowercase, hyphenated slug for new articles. For example, `public/articles/my-new-article.html` is published at `/articles/my-new-article/`. Use that clean URL when linking to the article.

Use [this existing article](./public/articles/new-http-query-method.html) as a template. Update the title, `<h1>`, publication date, and visible tags. Keep this structure inside the `<body>`:

```html
<main class="article-container">
  <h1>My New Article</h1>
  <div class="meta">
    <time datetime="2026-12-01">December 1, 2026</time>
  </div>
  <div class="tags">
    <span class="tag">Notes</span>
  </div>
  <article>
    <h2>Overview</h2>
    <p>Write the article here.</p>
  </article>
</main>
```

The [shared article route](./src/pages/articles/%5Bslug%5D.astro) wraps `<main>` in the site layout and adds a Home icon beside Share and related articles. It shows a return link labeled with the catalog name only when the browser identifies a catalog page as the referrer. The route also picks up article-specific `<style>` blocks from `<head>` and scripts from `<body>`. Use `<pre><code class="language-js">...</code></pre>` for highlighted code, changing the language as needed.

## 2. Add assets and catalog metadata

- **Card cover:** Put it in [`public/images/cover/`](./public/images/cover/) and use `imageSrc: 'images/cover/my-new-article.webp'` plus a descriptive `imageAlt`. If there is no cover, omit `imageSrc`; the card uses `imageLabel` if set, otherwise the title.
- **Inline images and downloads:** Put screenshots in a subfolder such as `public/images/my-new-article/`, and add other downloadable assets under `public/`. Use root-relative URLs in the article HTML, such as `/images/my-new-article/screenshot.webp`, without `/public`. Add alt text to meaningful images.
- **Interactive previews:** A local `previewGif` path can optionally accompany a static cover. Test any article-specific scripts or assets on the clean article URL, not just by opening the source HTML.

Add an entry to `baseArticlesData` in [`src/data/articles.js`](./src/data/articles.js):

```js
{
  id: 'my-new-article',
  path: 'articles/my-new-article',
  publishedAt: '2026-12-01',
  date: 'December 1, 2026',
  title: 'My New Article',
  description: 'A short description for the article card and page metadata.',
  tags: ['Notes'],
  imageSrc: 'images/cover/my-new-article.webp',
  imageAlt: 'Describe what the cover shows.'
},
```

- Match the filename exactly in `path`, including capitalization, but leave off `.html` and the leading slash. Keep `id` unique; use the slug for new articles.
- Keep the title, publication date, and tags in sync with the HTML. `publishedAt` is the ISO date used for ordering; `date` is the display label. For a later update, add or revise `updatedAt` (`YYYY-MM-DD`) without changing the original publication date.
- Every entry appears in **All Articles**. The exact tags `Cert` or `Badge` place it in **Certifications**; `Demo` and `HTB` place it in **Demos** and **HTB Writeups**. Reuse existing tags where appropriate. If you set an optional `repoUrl`, the site adds the `Repo` tag automatically.
- The **Building Blocks of the Internet** catalog is available at `/catalog/bboti/`. Add published series articles with the `BBOTI` tag; keep unfinished articles in `drafts/`.
- To feature the article in **Highlights**, edit the `featured` array in [`src/pages/index.astro`](./src/pages/index.astro) and use the article's `id` and a caption. Leave it alone for ordinary publication.

## 3. Build, verify, and publish

From the repository root with Node.js 24 and dependencies installed:

```sh
npm run build
npm run lint
npm test
npm run preview
```

The build regenerates related articles (also used by the homepage graph), read times, the sitemap, and the RSS feed. **Do not edit those outputs by hand.** New articles do not need voting database setup.

In the preview, open `/articles/my-new-article/` and find the card in `/catalog/all/` and any intended category. Check the title, date, tags, cover, body assets, and links. Commit the source HTML, metadata, assets, and any intentional changes to tracked generated files. When the changes are on `main`, run [Deploy Production](./.github/workflows/deploy-production.yml).
