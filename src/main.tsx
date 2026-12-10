import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { App } from './App'
import { loadAnalytics, rememberSource, trackContactTaps } from './lib/track'
import './styles/site.css'

rememberSource()
trackContactTaps()
loadAnalytics()

const root = document.getElementById('root')!
const app = (
  <StrictMode>
    <App url={location.pathname} />
  </StrictMode>
)

// Built pages arrive prerendered and are hydrated; the dev server starts from an empty root.
if (root.firstElementChild) hydrateRoot(root, app)
else createRoot(root).render(app)
