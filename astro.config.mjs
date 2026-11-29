import { defineConfig } from 'astro/config'
import sitemap from '@astrojs/sitemap'

export default defineConfig({
  site: 'https://codingatmyjob.github.io',
  integrations: [sitemap()],
  outDir: './dist/client',
  output: 'static',
  trailingSlash: 'ignore'
})
