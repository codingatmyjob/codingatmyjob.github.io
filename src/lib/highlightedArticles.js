const publishedDate = (article) => article.publishedAt || ''

export const recentArticles = (articles, limit = 3) =>
  [...articles].sort((a, b) => {
    const dateDifference = publishedDate(b).localeCompare(publishedDate(a))
    return dateDifference || a.title.localeCompare(b.title)
  }).slice(0, limit)

export const highlightedArticles = (articles, counts, limit = 3) => {
  const totals = counts instanceof Map ? counts : new Map()
  const slugFor = (path) => String(path || '').replace(/^\/?articles\//, '').replace(/\.html$/, '')
  const hasPositiveVotes = articles.some((article) => {
    const count = totals.get(slugFor(article.path)) ?? totals.get(article.legacySlug)
    return Number.isSafeInteger(count) && count > 0
  })

  if (!hasPositiveVotes) return recentArticles(articles, limit)

  return [...articles].sort((a, b) => {
    const countA = totals.get(slugFor(a.path)) ?? totals.get(a.legacySlug) ?? 0
    const countB = totals.get(slugFor(b.path)) ?? totals.get(b.legacySlug) ?? 0
    return countB - countA ||
      publishedDate(b).localeCompare(publishedDate(a)) ||
      a.title.localeCompare(b.title)
  }).slice(0, limit)
}
