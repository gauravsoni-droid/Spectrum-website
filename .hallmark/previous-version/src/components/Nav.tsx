import { useEffect, useState } from 'react'
import { nav } from '../content'

/** `base` prefixes hash links so the Terms page can link back into the home page. */
export default function Nav({ base = '' }: { base?: string }) {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  const close = () => setOpen(false)

  return (
    <header className={`nav ${scrolled ? 'is-scrolled' : ''} ${open ? 'is-open' : ''}`}>
      <a className="skip" href="#main">Skip to content</a>
      <div className="container flex h-full items-center justify-between gap-6">
        {/* Logo slot: replace this wordmark with <img src="/logo.svg" alt="Spectrum Industries" /> once the official file is supplied. */}
        <a className="wordmark" href={base || '#top'} aria-label="Spectrum Industries, home">
          <b>SPECTRUM</b>
          <span>Industries</span>
        </a>
        <nav aria-label="Main" className="hidden items-center gap-7 lg:flex">
          {nav.map((l) => (
            <a key={l.href} className="nav__link" href={base + l.href}>{l.label}</a>
          ))}
        </nav>
        <a className="btn btn--primary hidden lg:inline-flex" href={base + '#contact'}>Request a quote</a>
        <button className="menu-btn lg:hidden" aria-expanded={open} aria-controls="mobile-menu" onClick={() => setOpen((o) => !o)}>
          {open ? 'Close' : 'Menu'}
        </button>
      </div>
      {open && (
        <nav id="mobile-menu" className="mobile-menu lg:hidden" aria-label="Main">
          {nav.map((l) => (
            <a key={l.href} href={base + l.href} onClick={close}>{l.label}</a>
          ))}
          <a className="btn btn--primary mt-6 w-full" href={base + '#contact'} onClick={close}>Request a quote</a>
        </nav>
      )}
    </header>
  )
}
