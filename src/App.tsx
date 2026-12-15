import { useEffect } from 'react'
import { Router, usePath } from './lib/router'
import { matchRoute, notFound, preloadRoute } from './routes'
import { ContactBar, Footer, Header, Topbar } from './components/layout'
import { useFluidMotion, useReveal } from './lib/motion'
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

/** The short page name shown in the menu dock, from the first part of the address. */
const pageLabel = (path: string) => (path === '/' ? 'Home' : path.split('/')[1].replace(/-/g, ' '))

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
  useFluidMotion(path)

  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      {/* .page is what changes on navigation (see pageLeave/pageEnter); the dock and WhatsApp stay put */}
      <div className="page">
        <Topbar clear={route.clearHeader} />
        <main id="main" tabIndex={-1} key={path} className="outline-none">
          {route.render()}
        </main>
        <Footer />
      </div>
      {/* the 404 page is prerendered once for every unknown address, so its label cannot come from the path */}
      <Header title={route === notFound ? 'Not found' : pageLabel(path)} />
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
