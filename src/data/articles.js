import { readTimesByPath } from './readTimes'
import { getUpdatedDate } from './articleDates'

const baseArticlesData = [
  {
    id: 'github-copilot-levels-and-the-proficiency-badge',
    path: 'articles/github-copilot-levels-and-the-proficiency-badge',
    legacySlug: 'github-copilot-levels-badge',
    publishedAt: '2026-12-11',
    date: 'December 11, 2026',
    title: 'GitHub Copilot Levels and the Proficiency Badge',
    description: 'Check your GitHub Copilot proficiency and earn a free badge.',
    tags: ['Badge', 'AI', 'Microsoft', 'GitHub Copilot'],
    imageSrc: 'images/cover/github-copilot-pro-badge.png',
    imageAlt: 'GitHub Copilot Pro Badge at the Proficient level'
  },
  {
    id: 'bboti-01-names-dns',
    path: 'articles/bboti-01-names-dns',
    publishedAt: '2026-12-11',
    date: 'December 11, 2026',
    title: 'BBOTI #1 - Names: DNS',
    description: 'A beginner-friendly introduction to DNS, how domain names resolve to IP addresses, and why DNS failures can affect services.',
    tags: ['Notes', 'BBOTI', 'DNS', 'Networking'],
    imageSrc: 'images/cover/dns.gif',
    imageAlt: 'A dot follows a DNS lookup from the device through the resolver, root, TLD, and authoritative nameserver, then returns to the device.'
  },
  {
    id: 'how-fit-am-i',
    path: 'articles/how-fit-am-i',
    publishedAt: '2026-11-20',
    date: 'November 20, 2026',
    title: 'How Fit Am I?',
    description: 'Explore your relative fitness with an interactive demo built on 800K+ race results.',
    tags: ['Demo', 'Data Science', 'WebApp', 'Python'],
    imageSrc: 'images/cover/how-fit-am-i.svg',
    imageAlt: 'Waving black and white checkered flags on crossed gray poles above the 89th percentile text.'
  },
  {
    id: 'prompt-injection-demo',
    path: 'articles/prompt-injection-demo',
    publishedAt: '2026-07-24',
    date: 'July 24, 2026',
    title: 'Prompt Injection Demo',
    description: 'Demo using Hugging Face to demonstrate a type of Direct Prompt Injection; System Prompt Extraction.',
    tags: ['Demo', 'AI', 'Security'],
    imageSrc: 'images/cover/hf-logo.svg',
    imageAlt: 'Hugging Face logo.'
  },
  {
    id: 'how-i-built-a-related-articles-recommender',
    path: 'articles/how-i-built-a-related-articles-recommender',
    publishedAt: '2026-07-17',
    updatedAt: '2026-11-25',
    date: 'July 17, 2026',
    title: 'How I built a Related Articles Recommender',
    description: 'Tangent\'s related articles recommender, algorithms, and implementation details.',
    tags: ['Notes', 'Data Science', 'JavaScript'],
    imageSrc: 'images/cover/tf_idf_cover.svg',
    imageAlt: 'Related Articles Recommender'
  },
  {
    id: 'how-i-built-an-article-upvote-system',
    path: 'articles/how-i-built-an-article-upvote-system',
    legacySlug: 'cloudflare-worker-sql-article-upvotes',
    publishedAt: '2026-11-25',
    date: 'November 25, 2026',
    title: 'How I Built an Article Upvote System',
    description: 'An overview of Tangent\’s upvote system, built with Cloudflare Workers and D1.',
    tags: ['Notes', 'Cloudflare', 'SQL', 'JavaScript', 'API'],
    imageSrc: 'images/cover/Cloudflare_Logo.svg',
    imageAlt: 'Cloudflare logo'
  },
  {
    id: 'new-http-query-method',
    path: 'articles/new-http-query-method',
    publishedAt: '2026-07-07',
    date: 'July 07, 2026',
    title: 'HTTP QUERY Method',
    description: 'Exploring the newly standardized HTTP QUERY request method (RFC 10008), and how it differs from GET and POST.',
    tags: ['Notes', 'HTTP', 'API'],
    imageSrc: 'images/cover/HTTP_logo.svg',
    imageAlt: 'HTTP QUERY Method',
    imageInset: 'roomy'
  },
    {
    id: 'how-i-passed-azure-ai-fundamentals',
    path: 'articles/how-i-passed-azure-ai-fundamentals',
    publishedAt: '2026-06-26',
    date: 'June 26, 2026',
    title: 'How I passed Microsoft Azure AI Fundamentals',
    description: 'AI-900 review, study resources used, exam-day tips, and upcoming test changes.',
    tags: ['Cert', 'AI', 'Microsoft'],
    imageSrc: 'images/cover/ai-900.svg',
    imageAlt: 'How I passed Microsoft Azure AI Fundamentals'
  },
  {
    id: 'traffic-live-object-detection',
    path: 'articles/traffic-live-object-detection',
    publishedAt: '2026-06-26',
    date: 'June 26, 2026',
    title: 'Traffic Object Detection with TensorFlow.js',
    description: 'Live traffic feed with client-side COCO-SSD detection.',
    tags: ['Project', 'JavaScript', 'TensorFlow.js', 'Library'],
    imageSrc: 'images/cover/TensorFlow_cover.svg',
    imageAlt: 'Traffic Object Detection'
  },
  {
    id: 'using-prismjs-to-style-code',
    path: 'articles/using-prismjs-to-style-code',
    publishedAt: '2026-06-19',
    date: 'June 19, 2026',
    title: 'Using Prism.js to Style Code',
    description: 'Integrating Prism.js, language aliases, heuristic language detection, and toolbar.',
    tags: ['Notes', 'JavaScript', 'Prism.js', 'Library'],
    imageSrc: 'images/cover/prismjs-logo.svg',
    imageAlt: 'Using Prism.js',
    imageInset: 'roomy'
  },
  {
    id: 'discord-spotify-activity-tracker',
    path: 'articles/discord-spotify-activity-tracker',
    publishedAt: '2026-06-06',
    date: 'June 06, 2026',
    title: 'Discord Spotify Activity Tracker',
    description: 'Critique and rewrite of an old Discord bot command, writing it how I\'d do it today.',
    tags: ['Project', 'Python', 'Discord', 'Spotify'],
    repoUrl: 'https://github.com/codingatmyjob/Discord-Spotify-Activity-Tracker',
    imageSrc: 'images/cover/discord-spotify-activity-tracker.png',
    imageAlt: 'Discord Spotify Activity Tracker',
    imageInset: 'roomy'
  },
  {
    id: 'cruise-size-comparisons',
    path: 'articles/cruise-size-comparisons',
    publishedAt: '2026-06-02',
    date: 'June 02, 2026',
    title: 'Cruise Size Comparisons',
    description: 'Compare ships interactively and see how their lengths stack up across a 64-entry dataset.',
    tags: ['Project', 'JavaScript', 'WebApp', 'Data Science'],
    imageLabel: 'Cruise Size Comparisons'
  },
  {
    id: 'how-i-passed-oci-foundations-associate',
    path: 'articles/how-i-passed-oci-foundations-associate',
    publishedAt: '2026-05-15',
    date: 'May 15, 2026',
    title: 'How I Passed OCI Foundations Associate',
    description: 'An OCI Foundations Associate review, and opinions on the Oracle course.',
    tags: ['Cert', 'Cloud', 'Oracle'],
    imageSrc: 'images/cover/OCI25FNDCFA.png',
    imageAlt: 'How I Passed OCI Foundations Associate'
  },
  {
    id: 'typeahead-demo',
    path: 'articles/typeahead-demo',
    publishedAt: '2026-05-05',
    date: 'May 05, 2026',
    title: 'Typeahead Demo',
    description: 'An interactive typeahead/search suggestion demo with real-time data filtering and visual highlights.',
    tags: ['Demo', 'JavaScript', 'WebApp'],
    previewGif: 'images/cover/typeahead-preview.gif',
    imageSrc: 'images/cover/typeahead.png',
    imageAlt: 'Typeahead search fills in a name when a matching suggestion is selected'
  },
  {
    id: 'playing-in-traffic-and-heatmaps',
    path: 'articles/playing-in-traffic-and-heatmaps',
    publishedAt: '2026-05-02',
    date: 'May 02, 2026',
    title: 'Playing in Traffic and Heatmaps',
    description: 'Building a hex heatmap with Maps, TomTom, OpenStreetMap, and H3.',
    tags: ['Project', 'JavaScript', 'WebApp', 'API', 'Maps'],
    imageSrc: 'images/cover/hero.png',
    imageAlt: 'Playing in Traffic and Heatmaps'
  },
  {
    id: 'creating-a-pokemon-stock-bot',
    path: 'articles/creating-a-pokemon-stock-bot',
    publishedAt: '2026-05-01',
    date: 'May 01, 2026',
    title: 'Creating a Pokemon Stock Bot',
    description: 'How much work does a scalper put into stock checks for Pokemon products?',
    tags: ['Project', 'Python', 'API', 'Discord', 'Automation'],
    repoUrl: 'https://github.com/codingatmyjob/pokestock-bot',
    imageSrc: 'images/cover/pokestock.png',
    imageAlt: 'Creating a Pokemon Stock Bot'
  },
  {
    id: 'virtualbox-home-lab-setup',
    path: 'articles/VirtualBox-Home-Lab-Setup',
    publishedAt: '2025-11-08',
    date: 'November 08, 2025',
    title: 'VirtualBox Home Lab Setup',
    description: 'Building a home lab with VMs for hands-on penetration testing, exploit analysis, and traffic monitoring.',
    tags: ['Project', 'VM', 'SIEM', 'Security', 'Networking'],
    imageSrc: 'images/cover/VirtualBox_logo.png',
    imageAlt: 'VirtualBox Home Lab Setup',
    imageInset: 'roomy'
  },
  {
    id: 'htb-command-cheatsheet',
    path: 'articles/HTB-Command-Cheatsheet',
    publishedAt: '2025-11-02',
    date: 'November 2, 2025',
    title: 'HTB Command Cheatsheet',
    description: 'A regularly updated cheatsheet of essential commands and tools for CTFs and penetration testing.',
    tags: ['Reference', 'HTB', 'Pentest'],
    imageLabel: 'HTB Command Cheatsheet'
  },
  {
    id: 'htb-artificial-writeup',
    path: 'articles/HTB-Artificial-Writeup',
    publishedAt: '2025-10-27',
    date: 'October 27, 2025',
    title: 'HTB Artificial Writeup',
    description: 'A technical write up detailing steps taken pwn the Artificial HTB Machine.',
    tags: ['Writeup', 'HTB', 'Machine'],
    imageLabel: 'HTB Artificial Writeup'
  },
  {
    id: 'how-i-passed-security-plus',
    path: 'articles/how-i-passed-security-plus',
    publishedAt: '2025-10-26',
    date: 'October 26, 2025',
    title: 'How I passed CompTIA Security+ SY0-701',
    description: 'A Security+ review, glimpse into my study plan, resources used, and testing skills that helped me pass.',
    tags: ['Cert', 'Security', 'CompTIA'],
    imageSrc: 'images/cover/secplus.png',
    imageAlt: 'How I passed CompTIA Security+',
    imageClassName: 'article-card-image--default'
  },
  {
    id: 'how-i-passed-network-plus',
    path: 'articles/how-i-passed-network-plus',
    publishedAt: '2025-10-26',
    date: 'October 26, 2025',
    title: 'How I passed CompTIA Network+ N10-009',
    description: 'A Network+ review, including study resources used, and exam-day tips that helped me pass.',
    tags: ['Cert', 'Networking', 'CompTIA'],
    imageSrc: 'images/cover/netplus.png',
    imageAlt: 'How I passed CompTIA Network+',
    imageClassName: 'article-card-image--default'
  }
]

export const articlesData = baseArticlesData.map(article => ({
  ...article,
  tags: article.repoUrl ? [...article.tags, 'Repo'] : article.tags,
  updatedDate: getUpdatedDate(article),
  readingTime: article.path ? (readTimesByPath[article.path] ?? null) : null
}))