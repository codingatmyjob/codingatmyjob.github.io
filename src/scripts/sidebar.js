import { hydrateGithubStats } from './github-metrics.js'

const metricsDashboard = document.querySelector('.metrics-dashboard')
if (metricsDashboard) {
  const message = metricsDashboard.querySelector('.status-message')
  message.hidden = false
  message.textContent = 'Loading GitHub data…'
  hydrateGithubStats(metricsDashboard).then((loaded) => {
    if (loaded) message.hidden = true
    else message.textContent = 'Could not load GitHub data.'
  })
}
