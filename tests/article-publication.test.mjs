import { URL } from 'node:url'
import { expect, it } from 'vitest'
import { articlesData } from '../src/data/articles.js'
import { getHtmlPages } from '../src/lib/staticContent.js'

it('only serves articles listed in the published catalog', () => {
  const publicArticles = getHtmlPages(new URL('../public/articles/', import.meta.url))
    .map((slug) => `articles/${slug}`)
  const catalogPaths = articlesData.map(({ path }) => path).sort()

  expect(publicArticles).toEqual(catalogPaths)
})
