import { observeCardTags } from './tag-packing.js'
import { fetchVoteTotals, tileVoteLabel } from './vote-totals.js'
import { articlesData } from '../data/articles.js'
import { highlightedArticles, recentArticles } from '../lib/highlightedArticles.js'

const config = document.getElementById('home-data')
const grid = document.getElementById('articles-grid')
const layoutControls = document.getElementById('article-layout-controls')
const refreshTagPacking = observeCardTags(document)
const featuredShowcase = document.querySelector('.portfolio-showcase[data-votes-api]')

if (featuredShowcase) {
  const basePath = featuredShowcase.dataset.basePath || '/'
  const escapeHtml = (value) => String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
  const routeFor = (article) => `${basePath}articles/${String(article.path).replace(/^articles\//, '').replace(/\.html$/, '')}/`
  const imageFor = (source) => {
    if (!source || source.startsWith('http')) return source || ''
    if (source.startsWith('/')) return `${basePath}${source.replace(/^\/+/, '')}`
    return `${basePath}${source}`
  }
  const renderFeatured = (items) => {
    const grid = featuredShowcase.querySelector('.feature-grid')
    if (!grid) return
    grid.innerHTML = `
      <div class="feature-lead">
        ${items.length ? renderFeaturedCard(items[0], true) : ''}
      </div>
      ${items.length > 1 ? `<div class="feature-picks">${items.slice(1).map((item) => renderFeaturedCard(item, false)).join('')}</div>` : ''}
    `
  }
  const renderFeaturedCard = (item, lead) => {
    const previewGif = item.previewGif ? `${basePath}${item.previewGif}` : ''
    const imageSrc = imageFor(item.imageSrc)
    const cover = lead
      ? `<div class="article-image">${imageSrc ? `<picture>${previewGif ? `<source media="(prefers-reduced-motion: no-preference)" srcset="${escapeHtml(previewGif)}">` : ''}<img class="article-card-image ${escapeHtml(item.imageClassName || '')}" src="${escapeHtml(imageSrc)}" alt="${escapeHtml(item.imageAlt || item.title)}" loading="eager" fetchpriority="high" decoding="async"></picture>` : escapeHtml(item.imageLabel || item.title)}</div>`
      : ''
    return `<a class="article-card" href="${escapeHtml(routeFor(item))}" data-path="${escapeHtml(item.path)}">
      ${cover}
      <div class="article-content">
        <div class="article-card-meta"><div class="article-card-byline"><span class="article-date">${escapeHtml(item.date)}</span>${item.readingTime ? `<span class="article-byline-separator" aria-hidden="true"> &#183; </span><span class="reading-time">${escapeHtml(item.readingTime)} read</span>` : ''}</div></div>
        ${lead ? `<h3 class="article-title">${escapeHtml(item.title)}</h3>` : `<div class="article-title">${escapeHtml(item.title)}</div>`}
        <div class="article-description">${escapeHtml(item.description)}</div>
        <div class="article-tags">${item.tags.map((tag) => `<span class="tag">${escapeHtml(tag)}</span>`).join('')}</div>
      </div>
    </a>`
  }
  const showFeaturedVoteCounts = (counts) => {
    featuredShowcase.querySelectorAll('.article-card[data-path]').forEach((card) => {
      const slug = String(card.dataset.path || '').replace(/^\/?articles\//, '').replace(/\.html$/, '')
      const count = counts.get(slug)
      if (count === undefined || count === 0) return
      const tally = document.createElement('span')
      tally.className = 'article-card-vote-count'
      tally.textContent = tileVoteLabel(count)
      card.querySelector('.article-card-meta').append(tally)
    })
  }

  const voteTrail = featuredShowcase.querySelector('.feature-loading-votes')
  const allowMotion = matchMedia('(prefers-reduced-motion: no-preference)')
  let voteDropTimer
  const scheduleVoteDrop = () => {
    voteDropTimer = setTimeout(() => {
      if (allowMotion.matches) {
        const particle = document.createElementNS('http://www.w3.org/2000/svg', 'text')
        particle.setAttribute('x', '36')
        particle.setAttribute('y', '11')
        particle.textContent = Math.random() < .7 ? '+1' : '+2'
        voteTrail.append(particle)
        const fromX = (Math.random() < .5 ? -1 : 1) * (10 + Math.random() * 18)
        const fromY = -23 - Math.random() * 12
        particle.animate([
          { transform: `translate(${fromX}px, ${fromY}px)`, opacity: 0 },
          { opacity: 1, offset: .2 },
          { opacity: 1, offset: .75 },
          { transform: 'translate(0, 0) scale(.6)', opacity: 0 }
        ], { duration: 420, easing: 'ease-in' }).onfinish = () => particle.remove()
      }
      scheduleVoteDrop()
    }, 250 + Math.random() * 250)
  }
  if (voteTrail && allowMotion.matches) scheduleVoteDrop()

  const minimumLoadingTime = new Promise((resolve) => setTimeout(resolve, 1500))
  fetchVoteTotals(featuredShowcase.dataset.votesApi).then((counts) => {
    const featured = highlightedArticles(articlesData, counts)
    renderFeatured(featured)
    showFeaturedVoteCounts(counts)
  }).catch((error) => {
    console.warn('Could not load highlighted article vote totals:', error)
    renderFeatured(recentArticles(articlesData))
  }).finally(async () => {
    await minimumLoadingTime
    clearTimeout(voteDropTimer)
    voteTrail?.replaceChildren()
    featuredShowcase.dataset.highlightState = 'ready'
  })
}

if (config && grid) {
  const articles = JSON.parse(config.dataset.articles || '[]')
  const cardCache = new Map(Array.from(grid.querySelectorAll('.article-card[data-path]'), (card) => [card.dataset.path, card]))
  const basePath = config.dataset.base || '/'
  const searchInput = document.getElementById('article-search')
  const searchThrobber = document.querySelector('.search-throbber')
  const searchClear = document.querySelector('.search-clear')
  const searchSuggestions = document.getElementById('article-search-suggestions')
  const sortToggle = document.getElementById('sort-toggle')
  const sortDropdown = document.querySelector('.sort-dropdown')
  const sortOptions = new Map(Array.from(sortDropdown.querySelectorAll('[data-sort]'), (button) => [button.dataset.sort, button]))
  const filterToggle = document.getElementById('filter-toggle')
  const filterPanel = document.getElementById('tag-filter-panel')
  const filterList = document.getElementById('tag-filter-list')
  const filterCount = document.querySelector('.filter-count')
  const showcase = document.getElementById('portfolio-showcase')
  const gallery = document.getElementById('gallery')
  const galleryTitle = document.getElementById('gallery-title-text')
  const catalogButtons = Array.from(document.querySelectorAll('.catalog-card[data-catalog]'))
  const standaloneCatalog = config.dataset.catalog || ''
  const pagination = document.querySelector('.pagination-container')
  const pageCurrent = document.querySelector('.pagination-current')
  const pageTotal = document.querySelector('.pagination-total')
  const pageButtons = Array.from(document.querySelectorAll('.pagination-btn'))
  const contentCache = new Map()
  const params = new URLSearchParams(window.location.search)
  let query = params.get('q') || ''
  let selectedTags = [...new Set((params.get('tags') || '').split(',').filter(Boolean)
    .map((tag) => tag.toLowerCase() === 'claude code' ? 'Claude' : tag))]
  let sortOrder = sortOptions.has(params.get('sort')) ? params.get('sort') : 'newest'
  let catalog = ['all', 'certs', 'demos', 'htb', 'bboti'].includes(standaloneCatalog)
    ? standaloneCatalog
    : catalogButtons.some((button) => button.dataset.catalog === params.get('catalog'))
      ? params.get('catalog')
      : 'all'
  let currentPage = 1
  let searchTimer = null
  let suggestOnRender = false
  let activeSuggestion = -1
  let renderId = 0
  let voteCounts

  const escapeHtml = (value) => String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')

  const normalize = (value) => String(value || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
  const slugFor = (path) => String(path || '').replace(/^\/?articles\//, '').replace(/\.html$/, '')
  const routeFor = (path) => `${basePath}articles/${slugFor(path)}/`
  const voteCountFor = (path) => voteCounts?.get(slugFor(path))

  const showVoteCounts = (root) => {
    if (!voteCounts) return
    root.querySelectorAll('.article-card[data-path]').forEach((card) => {
      const count = voteCountFor(card.dataset.path)
      const existingTally = card.querySelector('.article-card-vote-count')
      if (count === undefined || count === 0) {
        existingTally?.remove()
        return
      }
      if (existingTally) {
        existingTally.textContent = tileVoteLabel(count)
        return
      }
      const tally = document.createElement('span')
      tally.className = 'article-card-vote-count'
      tally.textContent = tileVoteLabel(count)
      card.querySelector('.article-card-meta').append(tally)
    })
  }

  const loadVoteCounts = async () => {
    try {
      voteCounts = await fetchVoteTotals(config.dataset.votesApi)
      if (sortOrder === 'votes') render()
      else showVoteCounts(grid)
      if (showcase) showVoteCounts(showcase)
    } catch (error) {
      console.warn('Could not load article vote totals:', error)
      sortOptions.get('votes')?.remove()
      sortOptions.delete('votes')
      if (sortOrder === 'votes') {
        sortOrder = 'newest'
        currentPage = 1
        updateSortLabel()
        setUrl()
        render()
      }
    }
  }

  const imageFor = (source) => {
    if (!source || source.startsWith('http')) return source || ''
    if (source.startsWith('/')) return `${basePath}${source.replace(/^\/+/, '')}`
    return `${basePath}${source}`
  }

  const createCard = (article, index) => {
    const tags = article.tags || []
    const image = imageFor(article.imageSrc)
    const preview = article.previewGif ? `<source media="(prefers-reduced-motion: no-preference)" srcset="${escapeHtml(imageFor(article.previewGif))}">` : ''
    const imageTag = `<img class="article-card-image ${escapeHtml(article.imageClassName || '')}" src="${escapeHtml(image)}" alt="${escapeHtml(article.imageAlt || article.title || 'Article image')}"${article.imageInset ? ` data-image-inset="${escapeHtml(article.imageInset)}"` : ''} loading="${index === 0 ? 'eager' : 'lazy'}" decoding="async">`
    const imageMarkup = image
      ? preview ? `<picture>${preview}${imageTag}</picture>` : imageTag
      : escapeHtml(article.imageLabel || article.title)
    const metadata = `<span class="article-date">${escapeHtml(article.date)}</span>${article.readingTime
      ? `<span class="article-byline-separator" aria-hidden="true"> &#183; </span><span class="reading-time">${escapeHtml(article.readingTime)} read</span>`
      : ''}`
    const meta = `<div class="article-card-meta"><div class="article-card-byline">${metadata}</div></div>`
    const title = `<div class="article-title">${escapeHtml(article.title)}</div>`

    return `<a class="article-card" href="${escapeHtml(routeFor(article.path))}" data-path="${escapeHtml(article.path)}">
      <div class="article-image">${imageMarkup}</div>
      <div class="article-content">
        ${meta}${title}
        <div class="article-description">${escapeHtml(article.description)}</div>
        ${tags.length ? `<div class="article-tags">${tags.map((tag) => `<span class="tag">${escapeHtml(tag)}</span>`).join('')}</div>` : ''}
      </div>
    </a>`
  }

  const setCardLayout = (card, wide) => {
    const content = card.querySelector('.article-content')
    const meta = card.querySelector('.article-card-meta')
    const title = card.querySelector('.article-title')
    if (!content || !meta || !title) throw new Error('Article card has an invalid layout')

    const heading = content.querySelector('.article-index-heading')
    if (wide && !heading) {
      const wrapper = document.createElement('div')
      wrapper.className = 'article-index-heading'
      wrapper.append(title, meta)
      content.insertBefore(wrapper, content.firstChild)
      meta.classList.add('article-index-meta')
    } else if (!wide && heading) {
      content.insertBefore(meta, heading)
      content.insertBefore(title, meta.nextSibling)
      heading.remove()
      meta.classList.remove('article-index-meta')
    }
  }

  const renderCards = (items) => {
    const nextCards = items.map((article, index) => {
      let card = cardCache.get(article.path)
      if (!card) {
        const template = document.createElement('template')
        template.innerHTML = createCard(article, index)
        card = template.content.firstElementChild
        if (!card) throw new Error(`Could not render article card: ${article.path}`)
        cardCache.set(article.path, card)
      }
      setCardLayout(card, grid.dataset.layout === 'wide')
      return card
    })

    nextCards.forEach((card, index) => {
      const current = grid.children[index]
      if (current !== card) grid.insertBefore(card, current || null)
    })
    while (grid.children.length > nextCards.length) grid.lastElementChild.remove()
  }

  const setUrl = () => {
    const next = new URLSearchParams(window.location.search)
    if (!standaloneCatalog) {
      if (catalog !== 'all') next.set('catalog', catalog)
      else next.delete('catalog')
    }
    if (query.trim()) next.set('q', query.trim())
    else next.delete('q')
    if (selectedTags.length) next.set('tags', selectedTags.join(','))
    else next.delete('tags')
    if (sortOrder !== 'newest') next.set('sort', sortOrder)
    else next.delete('sort')
    if (next.get('view') === 'projects') next.delete('view')
    const search = next.toString()
    window.history.replaceState(null, '', `${window.location.pathname}${search ? `?${search}` : ''}${window.location.hash}`)
  }

  const getItemsPerPage = () => {
    if (window.innerWidth <= 768) return 8
    if (window.innerWidth <= 900) return 16
    return 24
  }
  let pageSize = getItemsPerPage()

  const getSearchContent = async (article) => {
    if (contentCache.has(article.path)) return contentCache.get(article.path)

    const file = article.path.endsWith('.html') ? article.path : `${article.path}.html`
    try {
      const response = await fetch(`${basePath}${file.replace(/^\/+/, '')}`, { cache: 'force-cache' })
      if (!response.ok) throw new Error(`HTTP ${response.status}`)
      const doc = new DOMParser().parseFromString(await response.text(), 'text/html')
      const content = {
        title: normalize(doc.querySelector('h1')?.textContent || article.title),
        tags: Array.from(doc.querySelectorAll('.tag'), (tag) => normalize(tag.textContent.trim())),
        content: normalize(doc.querySelector('article')?.textContent || '')
      }
      contentCache.set(article.path, content)
      return content
    } catch (error) {
      console.warn(`Failed to load content for ${article.path}:`, error)
      contentCache.set(article.path, null)
      return null
    }
  }

  const updateSortLabel = () => {
    const label = sortOptions.get(sortOrder).textContent.trim()
    sortToggle.querySelector('.sort-label').textContent = label
    sortToggle.setAttribute('aria-label', `Sort: ${label}`)
    sortToggle.title = `Sort: ${label}`
    const arrow = sortToggle.querySelector('.dropdown-arrow')
    arrow.classList.toggle('arrow-up', ['oldest', 'z-a', 'shortest-read'].includes(sortOrder))
    arrow.classList.toggle('arrow-down', !['oldest', 'z-a', 'shortest-read'].includes(sortOrder))
    sortOptions.forEach((button, value) => {
      button.classList.toggle('active', value === sortOrder)
    })
  }

  const updateFilterState = () => {
    filterToggle.classList.toggle('filters-active', selectedTags.length > 0)
    filterToggle.setAttribute('aria-expanded', String(!filterPanel.hidden))
    filterPanel.setAttribute('aria-hidden', String(filterPanel.hidden))
    filterCount.textContent = selectedTags.length ? String(selectedTags.length) : ''
    filterList.querySelectorAll('[data-tag]').forEach((button) => {
      const active = selectedTags.includes(button.dataset.tag)
      button.classList.toggle('active', active)
      button.setAttribute('aria-pressed', String(active))
    })
  }

  const closeSuggestions = () => {
    suggestOnRender = false
    activeSuggestion = -1
    searchSuggestions.hidden = true
    searchInput.setAttribute('aria-expanded', 'false')
    searchInput.removeAttribute('aria-activedescendant')
  }

  const showSuggestions = (articles, term) => {
    closeSuggestions()
    if (term.length < 2 || document.activeElement !== searchInput) return
    const titles = [...new Set(articles.map((article) => article.title))]
      .map((title) => ({ title, index: normalize(title).indexOf(term) }))
      .filter(({ index }) => index >= 0)
      .sort((a, b) => a.index - b.index)
      .slice(0, 6)
    if (!titles.length) return
    searchSuggestions.innerHTML = titles.map(({ title }, index) =>
      `<div id="article-search-option-${index}" role="option" aria-selected="false">${escapeHtml(title)}</div>`
    ).join('')
    searchSuggestions.hidden = false
    searchInput.setAttribute('aria-expanded', 'true')
  }

  const render = async (suggest = false) => {
    const requestId = ++renderId
    const term = normalize(query.trim())
    if (showcase) showcase.hidden = Boolean(term || selectedTags.length || sortOrder !== 'newest' || catalog !== 'all')
    searchThrobber.hidden = !term
    const catalogTags = { certs: ['Cert', 'Badge'], demos: ['Demo'], htb: ['HTB'] }
    const catalogTag = catalogTags[catalog]
    let filtered = articles.filter((article) => !catalogTag || catalogTag.some((tag) => article.tags.includes(tag)))
    filtered = filtered.filter((article) =>
      selectedTags.every((tag) => article.tags.some((articleTag) => articleTag.toLowerCase() === tag.toLowerCase()))
    )
    if (suggest) showSuggestions(filtered, term)

    if (term) {
      const content = await Promise.all(filtered.map(getSearchContent))
      if (requestId !== renderId) return
      filtered = filtered.filter((article, index) => {
        const searchable = content[index]
        return normalize(article.title).includes(term) ||
          (article.tags || []).some((tag) => normalize(tag).includes(term)) ||
          (searchable && (searchable.title.includes(term) ||
            searchable.tags.some((tag) => tag.includes(term)) ||
            searchable.content.includes(term)))
      })
    }

    filtered.sort((a, b) => {
      if (sortOrder === 'a-z' || sortOrder === 'z-a') {
        const left = (a.title || '').toLowerCase()
        const right = (b.title || '').toLowerCase()
        return sortOrder === 'a-z' ? left.localeCompare(right) : right.localeCompare(left)
      }
      if (sortOrder === 'votes') {
        const difference = (voteCountFor(b.path) ?? 0) - (voteCountFor(a.path) ?? 0)
        if (difference) return difference
      }
      if (sortOrder === 'longest-read' || sortOrder === 'shortest-read') {
        const readTimeA = Number.parseInt(a.readingTime, 10)
        const readTimeB = Number.parseInt(b.readingTime, 10)
        const hasReadTimeA = Number.isFinite(readTimeA)
        const hasReadTimeB = Number.isFinite(readTimeB)
        if (hasReadTimeA !== hasReadTimeB) return hasReadTimeA ? -1 : 1
        if (hasReadTimeA && readTimeA !== readTimeB) {
          return sortOrder === 'longest-read' ? readTimeB - readTimeA : readTimeA - readTimeB
        }
      }
      const dateDifference = (b.publishedAt || '').localeCompare(a.publishedAt || '')
      return (sortOrder === 'oldest' ? -dateDifference : dateDifference) ||
        a.title.localeCompare(b.title)
    })

    const visibleTags = [...new Set([...selectedTags, ...filtered.flatMap((article) => article.tags)])].sort()
    filterList.innerHTML = visibleTags.map((tag) =>
      `<button class="filter-item" type="button" data-tag="${escapeHtml(tag)}" aria-pressed="${selectedTags.includes(tag)}">${escapeHtml(tag)}</button>`
    ).join('')
    updateFilterState()

    const catalogTitles = {
      all: 'All Articles',
      certs: 'Certifications',
      demos: 'Demos',
      htb: 'HTB Writeups',
      bboti: 'BBOTI'
    }
    catalogButtons.forEach((button) => {
      button.setAttribute('aria-pressed', String(button.dataset.catalog === catalog))
    })
    if (galleryTitle) galleryTitle.textContent = catalogTitles[catalog]

    const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize))
    currentPage = Math.min(currentPage, totalPages)
    const first = (currentPage - 1) * pageSize
    const cards = filtered.slice(first, first + pageSize)
    if (cards.length) {
      renderCards(cards)
    } else {
      grid.innerHTML = `<div class="no-results"><div class="no-results-content">
          <svg class="no-results-icon" viewBox="0 0 24 24" width="48" height="48" fill="currentColor" aria-hidden="true"><path d="M15.5 14h-.79l-.28-.27C15.41 12.59 16 11.11 16 9.5 16 5.91 13.09 3 9.5 3S3 5.91 3 9.5 5.91 16 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/></svg>
          <h3 class="no-results-title">No articles found</h3>
          <p class="no-results-message">Try adjusting your search terms or filters to find what you're looking for.</p>
        </div></div>`
    }

    showVoteCounts(grid)
    refreshTagPacking()
    pagination.hidden = totalPages <= 1
    pageCurrent.textContent = String(currentPage)
    pageTotal.textContent = String(totalPages)
    pageButtons.forEach((button) => {
      const label = button.getAttribute('aria-label')
      button.disabled =
        (label === 'First page' || label === 'Previous page') ? currentPage === 1 :
          (label === 'Next page' || label === 'Last page') ? currentPage === totalPages : false
    })
    searchThrobber.hidden = true
    searchClear.hidden = !query
  }

  if (layoutControls) {
    const buttons = layoutControls.querySelectorAll('button[data-layout]')
    const setLayout = (layout) => {
      grid.dataset.layout = layout
      buttons.forEach((button) => {
        button.setAttribute('aria-pressed', String(button.dataset.layout === layout))
      })
    }

    try {
      if (localStorage.getItem('tangentArticleLayout') === 'wide') setLayout('wide')
    } catch (error) {
      console.warn('Article layout preference could not be read:', error)
    }

    buttons.forEach((button) => {
      button.addEventListener('click', () => {
        const layout = button.dataset.layout
        if (grid.dataset.layout === layout) return
        setLayout(layout)
        render()
        try {
          localStorage.setItem('tangentArticleLayout', layout)
        } catch (error) {
          console.warn('Article layout preference could not be saved:', error)
        }
      })
    })
    layoutControls.hidden = false
  }

  catalogButtons.forEach((button) => {
    button.addEventListener('click', () => {
      if (catalog === button.dataset.catalog) return
      catalog = button.dataset.catalog
      selectedTags = []
      currentPage = 1
      filterPanel.hidden = true
      setUrl()
      render()
      gallery?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    })
  })

  searchInput.value = query
  updateSortLabel()
  updateFilterState()
  setUrl()
  render().finally(() => {
    document.documentElement.classList.remove('article-layout-wide-pending')
  })
  if (config.dataset.votesApi) loadVoteCounts()

  const handleSearchInput = (event) => {
    if (event.isComposing) return
    closeSuggestions()
    query = searchInput.value
    currentPage = 1
    searchClear.hidden = !query
    searchThrobber.hidden = !query.trim()
    window.clearTimeout(searchTimer)
    renderId++
    if (!query.trim()) {
      render()
      setUrl()
      return
    }
    suggestOnRender = true
    searchTimer = window.setTimeout(() => {
      setUrl()
      render(suggestOnRender)
    }, 500)
  }

  const chooseSuggestion = (option) => {
    window.clearTimeout(searchTimer)
    closeSuggestions()
    query = searchInput.value = option.textContent
    currentPage = 1
    setUrl()
    render()
    searchInput.focus()
  }

  searchInput.addEventListener('input', handleSearchInput)
  searchInput.addEventListener('compositionend', handleSearchInput)
  searchInput.addEventListener('blur', closeSuggestions)
  searchInput.addEventListener('keydown', (event) => {
    if (event.isComposing || searchSuggestions.hidden) return
    if (event.key === 'Enter' && activeSuggestion !== -1) {
      event.preventDefault()
      chooseSuggestion(searchSuggestions.children[activeSuggestion])
    } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      const { children } = searchSuggestions
      children[activeSuggestion]?.setAttribute('aria-selected', 'false')
      const step = event.key === 'ArrowDown' ? 1 : -1
      activeSuggestion = activeSuggestion === -1 && step === -1
        ? children.length - 1
        : (activeSuggestion + step + children.length) % children.length
      const option = children[activeSuggestion]
      option.setAttribute('aria-selected', 'true')
      searchInput.setAttribute('aria-activedescendant', option.id)
      option.scrollIntoView({ block: 'nearest' })
    }
  })

  searchSuggestions.addEventListener('mousedown', (event) => {
    if (event.target.closest('[role="option"]')) event.preventDefault()
  })
  searchSuggestions.addEventListener('click', (event) => {
    const option = event.target.closest('[role="option"]')
    if (option) chooseSuggestion(option)
  })

  searchClear.addEventListener('click', () => {
    window.clearTimeout(searchTimer)
    closeSuggestions()
    searchInput.value = ''
    query = ''
    currentPage = 1
    searchThrobber.hidden = true
    searchClear.hidden = true
    setUrl()
    render()
    searchInput.focus()
  })

  sortToggle.addEventListener('click', () => {
    sortDropdown.hidden = !sortDropdown.hidden
    sortToggle.setAttribute('aria-expanded', String(!sortDropdown.hidden))
  })

  sortDropdown.addEventListener('click', (event) => {
    const button = event.target.closest('[data-sort]')
    if (!button) return
    sortOrder = button.dataset.sort
    currentPage = 1
    sortDropdown.hidden = true
    sortToggle.setAttribute('aria-expanded', 'false')
    updateSortLabel()
    setUrl()
    render()
  })

  filterToggle.addEventListener('click', () => {
    filterPanel.hidden = !filterPanel.hidden
    updateFilterState()
  })

  filterList.addEventListener('click', (event) => {
    const button = event.target.closest('[data-tag]')
    if (!button) return
    const tag = button.dataset.tag
    selectedTags = selectedTags.includes(tag)
      ? selectedTags.filter((value) => value !== tag)
      : [...selectedTags, tag]
    currentPage = 1
    updateFilterState()
    setUrl()
    render()
  })

  document.getElementById('filter-clear-btn').addEventListener('click', () => {
    selectedTags = []
    currentPage = 1
    filterPanel.hidden = true
    updateFilterState()
    setUrl()
    render()
  })

  document.addEventListener('click', (event) => {
    if (!sortToggle.contains(event.target) && !sortDropdown.contains(event.target)) {
      sortDropdown.hidden = true
      sortToggle.setAttribute('aria-expanded', 'false')
    }
    if (!filterToggle.contains(event.target) && !filterPanel.contains(event.target)) {
      filterPanel.hidden = true
      updateFilterState()
    }
  })

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !event.isComposing) {
      if (document.activeElement === searchInput && !searchSuggestions.hidden) event.preventDefault()
      closeSuggestions()
      sortDropdown.hidden = true
      filterPanel.hidden = true
      sortToggle.setAttribute('aria-expanded', 'false')
      updateFilterState()
    }
  })

  window.addEventListener('scroll', () => {
    sortDropdown.hidden = true
    filterPanel.hidden = true
    sortToggle.setAttribute('aria-expanded', 'false')
    updateFilterState()
  }, { passive: true })

  window.addEventListener('resize', () => {
    const nextPageSize = getItemsPerPage()
    if (nextPageSize === pageSize) return
    pageSize = nextPageSize
    render()
  })

  pageButtons.forEach((button) => {
    button.addEventListener('click', async () => {
      const label = button.getAttribute('aria-label')
      const totalPages = Number(pageTotal.textContent) || 1
      if (label === 'First page') currentPage = 1
      else if (label === 'Previous page') currentPage = Math.max(1, currentPage - 1)
      else if (label === 'Next page') currentPage = Math.min(totalPages, currentPage + 1)
      else if (label === 'Last page') currentPage = totalPages
      await render()
      gallery?.focus({ preventScroll: true })
      window.scrollTo({ top: 0, behavior: 'instant' })
    })
  })
}
