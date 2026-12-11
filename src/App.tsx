import { useEffect } from 'react'
import { Router, usePath } from './lib/router'
import { matchRoute, notFound, preloadRoute } from './routes'
import { ContactBar, Footer, Header } from './components/layout'
import { useReveal } from './lib/motion'
import { settings } from './lib/content'
import './styles/site.css'
import './styles/home.css'
import './styles/glass.css'
import './styles/sections.css'
import './styles/pages.css'

function setMeta(selector: string, attr: string, value: string) {
  const el = document.head.querySelector(selector)
  if (el) el.setAttribute(attr, value)
}

function Shell() {
  const path = usePath()
  const route = matchRoute(path) ?? notFound

  useEffect(() => {
    document.title = route.title
    setMeta('meta[name="description"]', 'content', route.description)
    setMeta('link[rel="canonical"]', 'href', settings.siteUrl + (path === '/' ? '/' : path))
    setMeta('meta[property="og:title"]', 'content', route.title)
    setMeta('meta[property="og:description"]', 'content', route.description)
  }, [path, route])

  useReveal(path)

  if (route.standalone) {
    return (
      <>
        <a className="skip" href="#main">
          Skip to content
        </a>
        <Header />
        <main id="main" tabIndex={-1} key={path} className="outline-none">
          {route.render()}
        </main>
      </>
    )
  }

  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <Header clear={route.clearHeader} />
      <main id="main" tabIndex={-1} key={path} className="outline-none">
        {route.render()}
      </main>
      <Footer />
      <ContactBar pageName={route.title} />
    </>
  )
}

export function App({ url }: { url: string }) {
  return (
    <Router initial={url} preload={preloadRoute}>
      <Shell />
    </Router>
  )
}
