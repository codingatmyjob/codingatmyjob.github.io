import { defineConfig } from 'astro/config'
import sitemap from '@astrojs/sitemap'

export default defineConfig({
  site: 'https://codingatmyjob.github.io',
  integrations: [sitemap()],
  redirects: {
    '/sidebar/status-hub': '/sidebar/metrics/',
    '/sidebar/status-hub.html': '/sidebar/metrics/'
  },
  outDir: './dist/client',
  output: 'static',
  trailingSlash: 'ignore'
})
