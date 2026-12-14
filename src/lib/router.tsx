import { createContext, useContext, useEffect, useRef, useState, type AnchorHTMLAttributes, type MouseEvent, type ReactNode } from 'react'
import { lenis, pageEnter, pageLeave } from './motion'

// A small history router. Every route is also prerendered to its own HTML file at build time,
// so this only takes over after the first page has loaded.
// ponytail: no nested routes or loaders; swap in react-router if the site ever needs them.

const Ctx = createContext({ path: '/', go: (_to: string) => {} })

export const usePath = () => useContext(Ctx).path
export const useNavigate = () => useContext(Ctx).go

const clean = (p: string) => p.replace(/\/+$/, '') || '/'

export function Router({ initial, preload, children }: { initial: string; preload?: (path: string) => Promise<void> | undefined; children: ReactNode }) {
  const [path, setPath] = useState(clean(initial))
  const navId = useRef(0)

  useEffect(() => {
    const onPop = () => {
      const next = clean(location.pathname)
      const id = ++navId.current
      const wait = preload?.(next)
      if (!wait) return setPath(next)
      wait.then(() => {
        if (navId.current === id) setPath(next)
      })
    }
    addEventListener('popstate', onPop)
    return () => removeEventListener('popstate', onPop)
  }, [preload])

  const go = (to: string) => {
    const url = new URL(to, location.href)
    const next = clean(url.pathname)
    const id = ++navId.current
    const commit = () => {
      if (navId.current !== id) return
      const changing = next !== path
      if (changing || url.search !== location.search) history.pushState(null, '', url.pathname + url.search + url.hash)
      if (changing) pageLeave()
      setPath(next)
      requestAnimationFrame(() => {
        if (changing) pageEnter()
        const target = url.hash && document.getElementById(url.hash.slice(1))
        // Lenis keeps its own scroll position, so jump through it when smooth scrolling is on.
        if (lenis) lenis.scrollTo(target || 0, { immediate: true, force: true })
        else if (target) target.scrollIntoView()
        else scrollTo(0, 0)
        // Move focus to the new page so keyboard and screen reader users land at its start.
        if (!target) document.getElementById('main')?.focus({ preventScroll: true })
      })
    }
    const wait = preload?.(next)
    if (wait) wait.then(commit)
    else commit()
  }

  return <Ctx.Provider value={{ path, go }}>{children}</Ctx.Provider>
}

type LinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & { to: string }

export function Link({ to, onClick, ...rest }: LinkProps) {
  const go = useNavigate()
  const handle = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e)
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    if (!to.startsWith('/') || rest.target || rest.download !== undefined) return
    const samePageHash = to.startsWith('/#') && location.pathname === '/'
    if (samePageHash) return
    e.preventDefault()
    go(to)
  }
  return <a href={to} onClick={handle} {...rest} />
}
