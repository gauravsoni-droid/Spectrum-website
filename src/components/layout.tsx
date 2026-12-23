import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { Link, usePath } from '../lib/router'
import { phoneHref, settings, whatsappHref } from '../lib/content'
import { lenis } from '../lib/motion'
import { WhatsAppIcon } from './ui'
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
          <SpectrumLogo />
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
 * Open, the menu is modal: the page is held still behind a scrim.
 */
export function Header({ title }: { title: string }) {
  const path = usePath()
  const [open, setOpen] = useState(false)
  // the "Click here" tag: until the menu is first opened, or for 10 seconds
  const [hint, setHint] = useState(true)
  const burger = useRef<HTMLButtonElement>(null)
  const menu = useRef<HTMLDivElement>(null)
  const refocus = useRef(false)
  const isOn = (to: string) => path === to || path.startsWith(to + '/')
  const close = () => {
    refocus.current = true
    setOpen(false)
  }

  useEffect(() => setOpen(false), [path])

  useEffect(() => {
    const t = setTimeout(() => setHint(false), 10000)
    return () => clearTimeout(t)
  }, [])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close()
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [open])

  useEffect(() => {
    if (!open) return
    setHint(false)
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
  }, [open])

  // every link rises in turn, Fluid's 0.02s apart
  let i = 0
  const rise = () => ({ '--i': i++ }) as CSSProperties

  return (
    <>
      <div className={`menu-scrim ${open ? 'is-on' : ''}`} onClick={close} aria-hidden="true" />
      <div ref={menu} className="menu" id="menu" data-open={open || undefined} role="dialog" aria-modal={open} aria-label="Menu" inert={!open}>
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

      <div className="dock" data-mode={open ? 'open' : 'closed'} data-hint={hint || undefined}>
        <span className="dock__bg" aria-hidden="true" />
        <Link to="/" className="dock__mark" aria-label={`${settings.brand}, home`} inert={open}>
          <img src="/brand/mark-on-dark.png" alt="" width={22} height={22} />
        </Link>
        <span className="dock__title" aria-hidden="true">
          <span>{title}</span>
        </span>
        <button ref={burger} className="dock__burger" aria-expanded={open} aria-controls="menu" aria-label="Menu" inert={open} onClick={() => setOpen(true)}>
          <span />
          <span />
        </button>
        <span className="dock__hint" aria-hidden="true">
          Click here
        </span>
        <button className="dock__swap dock__close" aria-label="Close menu" inert={!open} onClick={close}>
          <span />
        </button>
      </div>
    </>
  )
}

/** WhatsApp, fixed to the bottom left, clear of Netlify's badge in the bottom right (an icon on phones, labelled on larger screens). */
export function ContactBar({ pageName }: { pageName: string }) {
  return (
    <a className="wa-float wa-pulse" href={whatsappHref(pageName)} target="_blank" rel="noopener" aria-label="WhatsApp us">
      <WhatsAppIcon /> <span>WhatsApp us</span>
    </a>
  )
}

/**
 * The client prototype's footer (.foot): plants, offices and contact in three columns, the name set very large,
 * then ©, social and legal links. Phone and email stay as text (links, so a tap calls or writes).
 */
export function Footer() {
  return (
    <footer className="foot on-night">
      <div className="container">
        <div className="foot__cols">
          <div>
            <h2>Plants</h2>
            <p>
              {settings.plants.map((p) => (
                <span key={p.slug}>{p.place}</span>
              ))}
            </p>
          </div>
          <div>
            <h2>Offices</h2>
            <p>
              {settings.offices.map((o) => (
                <span key={o.name}>
                  {o.name}: {o.place}
                </span>
              ))}
            </p>
          </div>
          <div>
            <h2>Contact</h2>
            <p>
              <a href={phoneHref}>{settings.phone}</a>
              <a href={`mailto:${settings.email}`}>{settings.email}</a>
            </p>
          </div>
        </div>
        <p className="foot__word" aria-hidden="true">
          Spectrum
        </p>
        <div className="foot__base">
          <span>
            © {new Date().getFullYear()}, {settings.owner}
          </span>
          {settings.social.map((s) => (
            <a key={s.url} href={s.url} target="_blank" rel="noopener">
              {s.label}
            </a>
          ))}
          <span className="foot__spacer" />
          <Link to="/image-credits">Image credits</Link>
          <Link to="/privacy">Privacy policy</Link>
          <Link to="/terms">Terms</Link>
        </div>
      </div>
    </footer>
  )
}
