import { articlesData } from '../data/articles.js'
import { getSiteUrl } from '../siteUrls.js'

export const prerender = true

const escapeXml = (value) => String(value ?? '')
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;')
  .replace(/'/g, '&apos;')

const slugFor = (path) => String(path || '').replace(/^\/?articles\//, '').replace(/\.html$/, '')

export async function GET() {
  const siteUrl = getSiteUrl()
  const feedUrl = getSiteUrl('rss.xml')
  const sorted = [...articlesData].sort((a, b) =>
    String(b.updatedAt || b.publishedAt).localeCompare(String(a.updatedAt || a.publishedAt))
  )
  const latestBuild = sorted[0]?.updatedAt || sorted[0]?.publishedAt
  const items = sorted.map((article) => {
    const link = getSiteUrl(`articles/${slugFor(article.path)}/`)
    const pubDate = new Date(`${article.updatedAt || article.publishedAt}T00:00:00Z`).toUTCString()
    const categories = (article.tags || []).map((tag) => `<category>${escapeXml(tag)}</category>`).join('')
    return `
    <item>
      <title>${escapeXml(article.title)}</title>
      <link>${link}</link>
      <guid isPermaLink="true">${link}</guid>
      <pubDate>${pubDate}</pubDate>
      <description>${escapeXml(article.description)}</description>
      ${categories}
    </item>`
  }).join('')

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Tangent</title>
    <link>${siteUrl}</link>
    <atom:link href="${feedUrl}" rel="self" type="application/rss+xml" />
    <description>Cybersecurity and data science projects, interactive demos, technical notes, and experiments on Tangent.</description>
    <language>en-us</language>
    <lastBuildDate>${new Date(`${latestBuild}T00:00:00Z`).toUTCString()}</lastBuildDate>
    ${items}
  </channel>
</rss>`

  return new Response(xml, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' }
  })
}
