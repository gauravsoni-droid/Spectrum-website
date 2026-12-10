import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './styles/site.css'
import Home from './pages/Home'
import Terms from './pages/Terms'

// Two pages, so a pathname check stands in for a router. Netlify serves index.html for every path.
const isTerms = window.location.pathname.replace(/\/+$/, '') === '/terms-and-conditions'

createRoot(document.getElementById('root')!).render(<StrictMode>{isTerms ? <Terms /> : <Home />}</StrictMode>)
