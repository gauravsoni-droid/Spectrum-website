import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { App } from './App'
import { preloadRoute } from './routes'
import { loadAnalytics, rememberSource, trackContactTaps } from './lib/track'
import { startSmoothScroll } from './lib/motion'

rememberSource()
trackContactTaps()
loadAnalytics()

async function start() {
  // Load this page's split module before hydrating so the first render matches the prerendered HTML.
  await preloadRoute(location.pathname)
  const root = document.getElementById('root')!
  const app = (
    <StrictMode>
      <App url={location.pathname} />
    </StrictMode>
  )
  if (root.firstElementChild) hydrateRoot(root, app)
  else createRoot(root).render(app)
  startSmoothScroll()
}

start()
