import { URL } from 'node:url'
import { expect, it } from 'vitest'
import { articlesData } from '../src/data/articles.js'
import { addPageToolbar, getHtmlPages } from '../src/lib/staticContent.js'

it('only serves articles listed in the published catalog', () => {
  const publicArticles = getHtmlPages(new URL('../public/articles/', import.meta.url))
    .map((slug) => `articles/${slug}`)
  const catalogPaths = articlesData.map(({ path }) => path).sort()

  expect(publicArticles).toEqual(catalogPaths)
})

it('adds sidebar sharing without replacing main attributes or adding navigation actions', () => {
  const html = addPageToolbar('<main data-dashboard="metrics"><h1>Metrics</h1></main>', {
    basePath: '/portfolio/',
    title: 'Metrics "Dashboard" & Updates',
    description: 'Recent changes',
    canonical: 'https://example.com/portfolio/sidebar/metrics/'
  })

  expect(html).toMatch(/^<main data-dashboard="metrics"><div class="article-home-nav">/)
  expect(html).toContain('aria-label="Share page" data-share-title="Metrics &quot;Dashboard&quot; &amp; Updates"')
  expect(html).toContain('data-share-url="https://example.com/portfolio/sidebar/metrics/"')
  expect(html).not.toContain('aria-label="Home"')
  expect(html).not.toContain('data-catalog-return')
  expect(html).not.toContain('data-article-vote')
})

it('places the article upvote button to the right of Home', () => {
  const html = addPageToolbar('<main><h1>Article</h1></main>', {
    basePath: '/',
    title: 'Article',
    description: 'Article description',
    canonical: 'https://example.com/articles/article/',
    article: true,
    voteButton: '<button data-article-vote></button>'
  })

  expect(html.indexOf('aria-label="Home"')).toBeLessThan(html.indexOf('data-article-vote'))
})
