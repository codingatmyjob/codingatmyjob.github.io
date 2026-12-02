import { readdirSync, readFileSync } from 'node:fs'
import { basename, join } from 'node:path'

export function getHtmlPages(directory) {
  return readdirSync(directory)
    .filter((file) => file.toLowerCase().endsWith('.html'))
    .map((file) => basename(file, '.html'))
    .sort()
}

export function readHtmlPage(directory, page) {
  return readFileSync(join(directory, `${page}.html`), 'utf8')
}

export function extractMainHtml(html) {
  return html.match(/<main\b[^>]*>[\s\S]*?<\/main>/i)?.[0] || ''
}

export function addPageToolbar(html, { basePath, title, description, canonical, article = false, voteButton = '', besideHeading = false }) {
  const escapeAttribute = (value) => value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  const homeUrl = escapeAttribute(basePath)
  const returnLink = article
    ? `<a class="article-home-btn" data-catalog-return="${homeUrl}" hidden><span class="article-home-btn-icon" aria-hidden="true">&larr;</span><span data-catalog-return-label></span></a>`
    : ''
  const homeLink = `<a class="article-home-btn article-home-link" href="${homeUrl}" aria-label="Home" title="Home"><svg class="article-share-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m3 10 9-7 9 7v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path><path d="M9 21v-7h6v7"></path></svg></a>`
  const shareButton = `<button type="button" class="article-share-btn" aria-label="Share ${article ? 'article' : 'page'}" data-share-title="${escapeAttribute(title)}" data-share-description="${escapeAttribute(description)}" data-share-url="${escapeAttribute(canonical)}"><svg class="article-share-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="18" cy="5" r="3"></circle><circle cx="6" cy="12" r="3"></circle><circle cx="18" cy="19" r="3"></circle><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"></line><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"></line></svg><span class="article-share-btn-text">Share</span></button>`
  const toolbar = `<div class="article-home-nav">${returnLink}<div class="article-nav-actions">${voteButton}${homeLink}${shareButton}</div></div>`
  if (besideHeading) {
    return html.replace(/<h1\b[^>]*>[\s\S]*?<\/h1>/i, (heading) => `<div class="status-heading">${heading}${toolbar}</div>`)
  }
  return html.replace(/<main\b[^>]*>/i, (openingTag) => `${openingTag}${toolbar}`)
}

export function extractHeadStyles(html) {
  const head = html.match(/<head\b[^>]*>([\s\S]*?)<\/head>/i)?.[1] || ''
  return Array.from(head.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi), (match) => match[1])
}

export function extractJsonLd(html) {
  const head = html.match(/<head\b[^>]*>([\s\S]*?)<\/head>/i)?.[1] || ''
  return Array.from(head.matchAll(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi), (match) => match[1])
}

export function extractBodyScripts(html) {
  const body = html.match(/<body\b[^>]*>([\s\S]*?)<\/body>/i)?.[1] || ''
  return Array.from(body.matchAll(/<script\b([^>]*)>[\s\S]*?<\/script\s*>/gi), (match) => match[0])
}

export function removeScripts(html) {
  return html.replace(/<script\b[^>]*>[\s\S]*?<\/script\s*>/gi, '')
}

export function addBaseToRootPaths(html, basePath) {
  if (basePath === '/') return html
  return html.replace(/((?:href|src|poster)=["'])\/(?!\/)/gi, `$1${basePath}`)
}
