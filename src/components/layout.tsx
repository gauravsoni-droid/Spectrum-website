import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { Link, usePath } from '../lib/router'
import { families, familyHref, phoneHref, settings, whatsappHref } from '../lib/content'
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

/** After https://fluid.glass/: a slim top bar that scrolls away (and changes page) with the page: phone, logo, Get a quote. */
export function Topbar({ clear }: { clear?: boolean }) {
  return (
    <header className={`topbar ${clear ? 'topbar--clear' : ''}`}>
      <div className="container topbar__inner">
        <a className="topbar__phone" href={phoneHref}>
          {settings.phone}
        </a>
        <Link to="/" className="topbar__logo" aria-label={`${settings.brand}, home`}>
          <SpectrumLogo variant="header" />
        </Link>
        <Link to="/quote" className="topbar__quote">
          Get a quote
        </Link>
      </div>
    </header>
  )
}

/** A dark dock fixed to the bottom of the screen that opens the menu above it. */
export function Header({ title }: { title: string }) {
  const path = usePath()
  const [open, setOpen] = useState(false)
  const burger = useRef<HTMLButtonElement>(null)
  const menu = useRef<HTMLDivElement>(null)
  const isOn = (to: string) => path === to || path.startsWith(to + '/')

  useEffect(() => setOpen(false), [path])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      setOpen(false)
      burger.current?.focus()
    }
    addEventListener('keydown', onKey)
    menu.current?.querySelector('a')?.focus()
    lenis?.stop()
    document.documentElement.classList.add('menu-open')
    return () => {
      removeEventListener('keydown', onKey)
      lenis?.start()
      document.documentElement.classList.remove('menu-open')
    }
  }, [open])

  return (
    <>
      {open && <div className="menu-scrim" onClick={() => setOpen(false)} />}
      {open && (
        <div ref={menu} className="menu" id="menu" role="dialog" aria-modal="true" aria-label="Menu" data-lenis-prevent>
          <p className="menu__label">Menu</p>
          <nav aria-label="Main">
            <ul className="menu__main">
              {NAV.map((n, i) => (
                <li key={n.to} style={{ '--i': i } as CSSProperties}>
                  <Link to={n.to} aria-current={isOn(n.to) ? 'page' : undefined}>
                    {n.label}
                  </Link>
                </li>
              ))}
            </ul>
            <div className="menu__more">
              <ul>
                {MORE.map((n) => (
                  <li key={n.to}>
                    <Link to={n.to}>{n.label}</Link>
                  </li>
                ))}
              </ul>
              <ul>
                <li>
                  <a href={phoneHref}>{settings.phone}</a>
                </li>
                <li>
                  <a href={whatsappHref(title)} target="_blank" rel="noopener">
                    WhatsApp
                  </a>
                </li>
                <li>
                  <a href={`mailto:${settings.email}`}>Email us</a>
                </li>
              </ul>
            </div>
          </nav>
          <Link to="/quote" className="btn btn--light menu__quote">
            Get a quote
          </Link>
        </div>
      )}

      <div className={`dock ${open ? 'is-open' : ''}`}>
        <Link to="/" className="dock__mark" aria-label={`${settings.brand}, home`} tabIndex={open ? -1 : undefined}>
          <img src="/brand/mark-on-dark.png" alt="" width={22} height={22} />
        </Link>
        <span className="dock__title" aria-hidden="true">
          {title}
        </span>
        <button ref={burger} className="dock__burger" aria-expanded={open} aria-controls="menu" aria-label={open ? 'Close menu' : 'Menu'} onClick={() => setOpen((v) => !v)}>
          <span />
          <span />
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

const QUICK = [
  { to: '/glass', label: 'Glass catalogue' },
  { to: '/find-your-glass', label: 'Find your glass' },
  { to: '/applications', label: 'Applications' },
  { to: '/projects', label: 'Projects' },
  { to: '/professionals', label: 'For professionals' },
  { to: '/manufacturing', label: 'Manufacturing' },
  { to: '/knowledge', label: 'Knowledge centre' },
  { to: '/faq', label: 'FAQ' },
  { to: '/company', label: 'About us' },
  { to: '/company/careers', label: 'Careers' },
  { to: '/contact', label: 'Contact' },
]

/** After Fluid Glass: a full-bleed photograph with the links over it and the brand name set very large at the foot. */
export function Footer() {
  return (
    <footer className="footer on-night">
      <div className="footer__media" aria-hidden="true">
        <div data-speed="-0.12">
          <Img src="/images/facade-dusk.webp" alt="" sizes="100vw" />
        </div>
      </div>
      <div className="container footer__inner">
        <Link to="/" aria-label={`${settings.brand}, home`} className="footer__mark">
          <img src="/brand/mark-on-dark.png" alt="" width={40} height={40} />
        </Link>
        <div className="footer__cols">
          <div className="grid gap-5 content-start">
            <p className="max-w-[30ch]">Architectural glass from two Assam plants, with {settings.matrixName} doors, windows and facades.</p>
            <ul>
              <li>
                <a href={phoneHref}>{settings.phone}</a>
              </li>
              <li>
                <a href={whatsappHref('Footer')} target="_blank" rel="noopener">
                  WhatsApp {settings.phone}
                </a>
              </li>
              <li>
                <a href={`mailto:${settings.email}`}>{settings.email}</a>
              </li>
            </ul>
          </div>
          <div>
            <h2>Our plants</h2>
            <ul className="!gap-5">
              {settings.plants.map((p) => (
                <li key={p.slug}>
                  {p.name}
                  <br />
                  <span className="muted">{p.address || p.place}</span>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2>Products</h2>
            <ul>
              {families.map((f) => (
                <li key={f.slug}>
                  <Link to={familyHref(f)}>{f.href ? 'Aluminium systems' : f.name}</Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2>Quick links</h2>
            <ul>
              {QUICK.map((q) => (
                <li key={q.to}>
                  <Link to={q.to}>{q.label}</Link>
                </li>
              ))}
            </ul>
          </div>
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
    </footer>
  )
}
