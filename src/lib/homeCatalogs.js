import { articlesData } from '../data/articles.js'

const catalogItems = {
  all: articlesData,
  certs: articlesData.filter((article) => article.tags.includes('Cert') || article.tags.includes('Badge')),
  demos: articlesData.filter((article) => article.tags.includes('Demo')),
  htb: articlesData.filter((article) => article.tags.includes('HTB')),
  bboti: articlesData.filter((article) => article.tags.includes('BBOTI'))
}

const activityDate = (article) => article?.updatedAt || article?.publishedAt || ''
const latestArticle = (items) => [...items].sort((a, b) =>
  activityDate(b).localeCompare(activityDate(a))
)[0]

export function latestActivityLabel(article) {
  if (!article) return ''
  if (!article.updatedAt) return `Posted ${article.date}`
  return `Updated ${new Intl.DateTimeFormat('en-US', {
    month: 'long',
    timeZone: 'UTC',
    day: 'numeric',
    year: 'numeric'
  }).format(new Date(`${article.updatedAt}T00:00:00Z`))}`
}

export const orderedCatalogs = [
  { id: 'all', title: 'All Articles', description: 'Browse the full collection of project notes, guides, reviews, and experiments.' },
  { id: 'certs', title: 'Certifications', description: 'Explore exam reviews, certifications and badges, preparation notes, and lessons learned.' },
  { id: 'demos', title: 'Demos', description: 'Try hands-on experiments, interactive tools, and working project prototypes.' },
  { id: 'htb', title: 'HTB Writeups', description: 'Read Hack The Box machine writeups, lab notes, and useful command references.' },
  { id: 'bboti', title: 'BBOTI', description: 'Explore the systems and protocols that quietly keep the internet running, and learn what happens when they fail.' }
].map((catalog) => {
  const items = catalogItems[catalog.id]
  return { ...catalog, count: items.length, latest: latestArticle(items) }
}).sort((a, b) => activityDate(b.latest).localeCompare(activityDate(a.latest)) || b.count - a.count)
