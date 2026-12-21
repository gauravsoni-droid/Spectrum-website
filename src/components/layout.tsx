import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { Link, usePath } from '../lib/router'
import { phoneHref, settings, whatsappHref } from '../lib/content'
import { lenis } from '../lib/motion'
import { Img, WhatsAppIcon } from './ui'
import { SpectrumLogo } from './spectrum-logo'

export const NAV = [
  { to: '/glass', label: 'Glass' },
  { to: '/aluminium', label: 'Aluminium' },
  { to: '/applications', label: 'Applications' },
  { to: '/projects', label: 'Projects' },
  { to: '/company', label: 'About' },
  { to: '/contact', label: 'Contact' },
]

const MORE = [
  { to: '/find-your-glass', label: 'Find your glass' },
  { to: '/professionals', label: 'Professionals' },
  { to: '/manufacturing', label: 'Manufacturing' },
  { to: '/knowledge', label: 'Knowledge' },
  { to: '/faq', label: 'FAQ' },
]

/**
 * After https://fluid.glass/: a slim top bar that scrolls away (and changes page) with the page: phone, logo, Get a quote.
 * The Glass / Aluminium switch is the client prototype's (.houses-switch): the Matrix pages mark Aluminium, every other page Glass.
 */
export function Topbar({ clear }: { clear?: boolean }) {
  const path = usePath()
  const alu = path === '/aluminium' || path.startsWith('/aluminium/')
  return (
    <header className={`topbar ${clear ? 'topbar--clear' : ''}`}>
      <div className="container topbar__inner">
        <a className="topbar__phone" href={phoneHref}>
          {settings.phone}
        </a>
        <Link to="/" className="topbar__logo" aria-label={`${settings.brand}, home`}>
          <SpectrumLogo variant="header" />
        </Link>
        <div className="topbar__end">
          <nav className="houses-switch" aria-label="Brands">
            <Link to="/glass" aria-current={alu ? undefined : 'true'}>
              Glass
            </Link>
            <Link to="/aluminium" aria-current={alu ? 'true' : undefined}>
              <span className="houses-switch__dot" aria-hidden="true" />
              Aluminium
            </Link>
          </nav>
          <Link to="/quote" className="topbar__quote">
            Get a quote
          </Link>
        </div>
      </div>
    </header>
  )
}

/**
 * After https://fluid.glass/: a dark dock fixed to the bottom of the screen that opens the menu above it.
 * 'open' is the menu opened from the dock (modal: the page is held still behind a scrim).
 * 'end' is Fluid's footer state: when the scroll comes to rest at the very end of the page the menu opens on its own
 * over the footer, the dock shows "back to top", and scrolling away closes it again. The page stays usable.
 */
export function Header({ title }: { title: string }) {
  const path = usePath()
  const [mode, setMode] = useState<'closed' | 'open' | 'end'>('closed')
  const open = mode !== 'closed'
  const modal = mode === 'open'
  const burger = useRef<HTMLButtonElement>(null)
  const menu = useRef<HTMLDivElement>(null)
  const refocus = useRef(false)
  const isOn = (to: string) => path === to || path.startsWith(to + '/')
  const close = () =>
    setMode((m) => {
      if (m === 'open') refocus.current = true
      return 'closed'
    })

  useEffect(() => setMode('closed'), [path])

  useEffect(() => {
    let t = 0
    const onScroll = () => {
      clearTimeout(t)
      const end = scrollY > 0 && innerHeight + scrollY >= document.documentElement.scrollHeight - 2
      if (end) t = window.setTimeout(() => setMode((m) => (m === 'closed' ? 'end' : m)), 150)
      else setMode((m) => (m === 'end' ? 'closed' : m))
    }
    addEventListener('scroll', onScroll, { passive: true })
    return () => {
      removeEventListener('scroll', onScroll)
      clearTimeout(t)
    }
  }, [])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close()
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [open])

  useEffect(() => {
    if (!modal) return
    menu.current?.querySelector('a')?.focus()
    lenis?.stop()
    document.documentElement.classList.add('menu-open')
    return () => {
      lenis?.start()
      document.documentElement.classList.remove('menu-open')
      // runs after the dock has re-rendered, so the burger is focusable again
      if (refocus.current) burger.current?.focus()
      refocus.current = false
    }
  }, [modal])

  // scrolling away from the end closes the menu
  const toTop = () => (lenis ? lenis.scrollTo(0) : scrollTo({ top: 0, behavior: 'smooth' }))

  // every link rises in turn, Fluid's 0.02s apart
  let i = 0
  const rise = () => ({ '--i': i++ }) as CSSProperties

  return (
    <>
      <div className={`menu-scrim ${modal ? 'is-on' : ''}`} onClick={close} aria-hidden="true" />
      <div ref={menu} className="menu" id="menu" data-open={open || undefined} role="dialog" aria-modal={modal} aria-label="Menu" inert={!open}>
        <span className="menu__bg" aria-hidden="true" />
        <div className="menu__inner" data-lenis-prevent>
          <p className="menu__label menu__fade">Menu</p>
          <nav aria-label="Main">
            <ul className="menu__main">
              {NAV.map((n) => (
                <li key={n.to}>
                  <Link to={n.to} aria-current={isOn(n.to) ? 'page' : undefined} style={rise()}>
                    {n.label}
                  </Link>
                </li>
              ))}
            </ul>
            <div className="menu__more">
              <ul>
                {MORE.map((n) => (
                  <li key={n.to}>
                    <Link to={n.to} style={rise()}>
                      {n.label}
                    </Link>
                  </li>
                ))}
              </ul>
              <ul>
                <li>
                  <a href={phoneHref} style={rise()}>
                    {settings.phone}
                  </a>
                </li>
                <li>
                  <a href={whatsappHref(title)} target="_blank" rel="noopener" style={rise()}>
                    WhatsApp
                  </a>
                </li>
                <li>
                  <a href={`mailto:${settings.email}`} style={rise()}>
                    Email us
                  </a>
                </li>
              </ul>
            </div>
          </nav>
          <Link to="/quote" className="btn btn--light menu__quote menu__fade">
            Get a quote
          </Link>
        </div>
      </div>

      <div className="dock" data-mode={mode}>
        <span className="dock__bg" aria-hidden="true" />
        <Link to="/" className="dock__mark" aria-label={`${settings.brand}, home`} inert={open}>
          <img src="/brand/mark-on-dark.png" alt="" width={22} height={22} />
        </Link>
        <span className="dock__title" aria-hidden="true">
          <span>{title}</span>
        </span>
        <button ref={burger} className="dock__burger" aria-expanded={open} aria-controls="menu" aria-label="Menu" inert={open} onClick={() => setMode('open')}>
          <span />
          <span />
        </button>
        <span className="dock__hint" aria-hidden="true">
          Click here
        </span>
        <button className="dock__swap dock__close" aria-label="Close menu" inert={mode !== 'open'} onClick={close}>
          <span />
        </button>
        <button className="dock__swap dock__top" aria-label="Back to top" inert={mode !== 'end'} onClick={toTop}>
          <span>↑</span>
        </button>
      </div>
    </>
  )
}

/** WhatsApp, fixed to the bottom right beside the menu dock (an icon on phones, labelled on larger screens). */
export function ContactBar({ pageName }: { pageName: string }) {
  return (
    <a className="wa-float wa-pulse" href={whatsappHref(pageName)} target="_blank" rel="noopener" aria-label="WhatsApp us">
      <WhatsAppIcon /> <span>WhatsApp us</span>
    </a>
  )
}

/**
 * After Fluid Glass: one screen of photograph with the mark at the top and the brand name set very large at the foot.
 * The links live in the menu, which opens over the footer at the end of every page (see Header).
 */
export function Footer() {
  return (
    <footer className="footer on-night">
      <div className="footer__reveal">
        <div className="footer__media" aria-hidden="true">
          <Img src="/images/facade-dusk.webp" alt="" sizes="100vw" />
        </div>
        <div className="container footer__inner">
          <div className="footer__top">
            <Link to="/" aria-label={`${settings.brand}, home`} className="footer__mark">
              <img src="/brand/mark-on-dark.png" alt="" width={40} height={40} />
            </Link>
            {/* name, phone and plant towns on every page, for local search and for visitors looking for a number */}
            <p className="footer__contact">
              <a href={phoneHref}>{settings.phone}</a>
              <a href={whatsappHref('Footer')} target="_blank" rel="noopener">
                WhatsApp
              </a>
              <a href={`mailto:${settings.email}`}>{settings.email}</a>
            </p>
            <p className="footer__plants">
              <span className="footer__label">Plants</span>
              {settings.plants.map((p) => (
                <span key={p.slug}>{p.address || p.place}</span>
              ))}
            </p>
          </div>
          <p className="footer__word" aria-hidden="true">
            Spectrum
          </p>
          <div className="footer__base">
            <span>
              © {new Date().getFullYear()}, {settings.owner}
            </span>
            {settings.social.map((s) => (
              <a key={s.url} href={s.url} target="_blank" rel="noopener">
                {s.label}
              </a>
            ))}
            <span className="footer__spacer" />
            <Link to="/image-credits">Image credits</Link>
            <Link to="/privacy">Privacy policy</Link>
            <Link to="/terms">Terms</Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
