import { useEffect, useRef, useState } from 'react'
import { Link, usePath } from '../lib/router'
import { families, familyHref, glassFamilies, phoneHref, settings, whatsappHref } from '../lib/content'
import { Chevron, Img, PhoneIcon, WhatsAppIcon } from './ui'

export const NAV = [
  { to: '/applications', label: 'Applications' },
  { to: '/aluminium', label: 'Aluminium systems' },
  { to: '/projects', label: 'Projects' },
  { to: '/professionals', label: 'For professionals' },
  { to: '/company', label: 'Company' },
]

const Logo = ({ height }: { height?: number }) => (
  <picture>
    <source srcSet="/brand/spectrum-logo.webp" type="image/webp" />
    <img src="/brand/spectrum-logo.png" alt={settings.brand} width={482} height={240} style={height ? { height } : undefined} />
  </picture>
)

export function Header({ clear }: { clear?: boolean }) {
  const path = usePath()
  const [panel, setPanel] = useState(false)
  const [drawer, setDrawer] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const ref = useRef<HTMLElement>(null)
  const panelBtn = useRef<HTMLButtonElement>(null)
  const menuBtn = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const on = () => setScrolled(scrollY > 24)
    on()
    addEventListener('scroll', on, { passive: true })
    return () => removeEventListener('scroll', on)
  }, [])

  useEffect(() => {
    setPanel(false)
    setDrawer(false)
  }, [path])

  useEffect(() => {
    if (!panel && !drawer) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      if (panel) panelBtn.current?.focus()
      if (drawer) menuBtn.current?.focus()
      setPanel(false)
      setDrawer(false)
    }
    const onDown = (e: PointerEvent) => {
      if (panel && !ref.current?.contains(e.target as Node)) setPanel(false)
    }
    addEventListener('keydown', onKey)
    addEventListener('pointerdown', onDown)
    document.body.style.overflow = drawer ? 'hidden' : ''
    return () => {
      removeEventListener('keydown', onKey)
      removeEventListener('pointerdown', onDown)
      document.body.style.overflow = ''
    }
  }, [panel, drawer])

  const hoverable = () => matchMedia('(hover: hover) and (pointer: fine)').matches
  const isOn = (to: string) => path === to || path.startsWith(to + '/')

  return (
    <header
      ref={ref}
      className={`header ${clear ? 'header--clear' : ''} ${scrolled ? 'is-scrolled' : ''} ${panel ? 'is-open' : ''}`}
      onMouseLeave={() => hoverable() && setPanel(false)}
    >
      <div className="container header__inner">
        <Link to="/" className="header__logo" aria-label={`${settings.brand}, home`}>
          <Logo />
        </Link>
        <nav className="header__nav" aria-label="Main">
          <button
            ref={panelBtn}
            className="header__link"
            aria-expanded={panel}
            aria-controls="glass-panel"
            onClick={() => setPanel((v) => !v)}
            onMouseEnter={() => hoverable() && setPanel(true)}
          >
            Glass products <Chevron />
          </button>
          {NAV.map((n) => (
            <Link key={n.to} to={n.to} className="header__link" aria-current={isOn(n.to) ? 'page' : undefined} onMouseEnter={() => hoverable() && setPanel(false)}>
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="header__actions">
          <a className="header__phone" href={phoneHref}>
            {settings.phone}
          </a>
          <Link to="/quote" className="btn btn--primary header__quote">
            Get a quote
          </Link>
          <button ref={menuBtn} className="menu-btn" aria-expanded={drawer} aria-controls="drawer" onClick={() => setDrawer(true)}>
            Menu
          </button>
        </div>
      </div>

      {panel && (
        <div className="panel" id="glass-panel">
          <div className="container">
            <ul className="panel__grid list-none m-0">
              {families.map((f) => (
                <li key={f.slug}>
                  <Link to={familyHref(f)} className="panel__item">
                    <Img src={f.image} alt="" sizes="72px" />
                    <span>
                      <strong className="font-semibold">{f.name}</strong>
                      <small>{f.line}</small>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
            <div className="panel__foot">
              <Link to="/glass" className="link">
                All glass products
              </Link>
              <Link to="/find-your-glass" className="link">
                Help me choose a glass
              </Link>
            </div>
          </div>
        </div>
      )}

      {drawer && (
        <>
          <div className="drawer-scrim" onClick={() => setDrawer(false)} />
          <div className="drawer" id="drawer" role="dialog" aria-modal="true" aria-label="Menu">
            <div className="drawer__top">
              <button className="drawer__close" onClick={() => setDrawer(false)} autoFocus>
                Close
              </button>
            </div>
            <nav aria-label="Main">
              <details>
                <summary>
                  Glass products <Chevron />
                </summary>
                <div className="sub">
                  {glassFamilies.map((f) => (
                    <Link key={f.slug} to={familyHref(f)}>
                      {f.name}
                    </Link>
                  ))}
                  <Link to="/glass">All glass products</Link>
                  <Link to="/find-your-glass">Help me choose a glass</Link>
                </div>
              </details>
              {NAV.map((n) => (
                <Link key={n.to} to={n.to}>
                  {n.label}
                </Link>
              ))}
              <Link to="/manufacturing">Manufacturing and quality</Link>
              <Link to="/contact">Contact</Link>
            </nav>
            <div className="mt-8 grid gap-3">
              <Link to="/quote" className="btn btn--primary">
                Get a quote
              </Link>
              <a className="btn btn--quiet" href={phoneHref}>
                <PhoneIcon /> {settings.phone}
              </a>
            </div>
          </div>
        </>
      )}
    </header>
  )
}

/** Call, WhatsApp and Get a quote: a bar fixed to the bottom on phones, a WhatsApp button on larger screens. */
export function ContactBar({ pageName }: { pageName: string }) {
  return (
    <>
      <nav className="mobile-bar" aria-label="Contact">
        <a href={phoneHref}>
          <PhoneIcon /> Call
        </a>
        <a href={whatsappHref(pageName)} target="_blank" rel="noopener" className="wa-pulse">
          <WhatsAppIcon /> WhatsApp
        </a>
        <Link to="/quote" className="is-quote">
          Get a quote
        </Link>
      </nav>
      <a className="wa-float wa-pulse" href={whatsappHref(pageName)} target="_blank" rel="noopener">
        <WhatsAppIcon /> WhatsApp us
      </a>
    </>
  )
}

const QUICK = [
  { to: '/glass', label: 'All glass products' },
  { to: '/find-your-glass', label: 'Find your glass' },
  { to: '/applications', label: 'Applications' },
  { to: '/projects', label: 'Projects' },
  { to: '/professionals', label: 'For professionals' },
  { to: '/manufacturing', label: 'Manufacturing and quality' },
  { to: '/knowledge', label: 'Knowledge centre' },
  { to: '/faq', label: 'Questions and answers' },
  { to: '/company', label: 'About us' },
  { to: '/company/careers', label: 'Careers' },
  { to: '/contact', label: 'Contact' },
]

export function Footer() {
  return (
    <footer className="footer on-night">
      <div className="container grid gap-12">
        <div className="grid gap-10 md:grid-cols-2 xl:grid-cols-[minmax(0,1.3fr)_repeat(3,minmax(0,1fr))]">
          <div className="grid gap-5 content-start">
            <Link to="/" aria-label={`${settings.brand}, home`} className="w-fit">
              <Logo height={84} />
            </Link>
            <p className="muted max-w-[34ch]">Processed architectural glass from two plants in Assam, with aluminium doors, windows and facades from our sister brand {settings.matrixName}.</p>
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
                  <strong className="font-semibold">{p.name}</strong>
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
                  <Link to={familyHref(f)}>{f.name}</Link>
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
        <div className="flex flex-wrap gap-x-8 gap-y-3 pt-8 border-t border-[var(--hairline-night)] muted">
          <span>A brand of {settings.owner}</span>
          <span>© {new Date().getFullYear()} {settings.owner}</span>
          {settings.social.map((s) => (
            <a key={s.url} href={s.url} target="_blank" rel="noopener">
              {s.label}
            </a>
          ))}
          <Link to="/image-credits">Image credits</Link>
          <Link to="/privacy">Privacy policy</Link>
          <Link to="/terms">Terms</Link>
        </div>
      </div>
    </footer>
  )
}
