import type { ReactNode } from 'react'
import { Link } from '../lib/router'
import { families, familyHref, settings, type Family } from '../lib/content'

/** The Matrix Aluminium logo on its ink tile, or the name until a logo is set in the content system. */
export function MatrixMark() {
  return settings.matrixLogo ? (
    <span className="matrix-mark">
      <img src={settings.matrixLogo} alt={settings.matrixName} width={960} height={235} />
    </span>
  ) : (
    <p className="text-2xl uppercase tracking-[0.02em]">{settings.matrixName}</p>
  )
}

/** Netlify's image service resizes and compresses uploads from the content system on the live site. */
const resized = (src: string, w: number) => `/.netlify/images?url=${encodeURIComponent(src)}&w=${w}&fm=webp&q=78`

/**
 * Site images in /images come in 800 and 1600 pixel widths. Photos staff upload through the
 * content system (/uploads) are resized by Netlify in production and used as they are in development.
 */
export function Img({ src, alt, sizes = '100vw', eager, className }: { src: string; alt: string; sizes?: string; eager?: boolean; className?: string }) {
  const own = /^\/images\/[^/]+\.webp$/.test(src)
  const upload = import.meta.env.PROD && src.startsWith('/uploads/') && !src.endsWith('.svg')
  const srcSet = own
    ? `${src.replace(/\.webp$/, '-800.webp')} 800w, ${src} 1600w`
    : upload
      ? `${resized(src, 800)} 800w, ${resized(src, 1600)} 1600w`
      : undefined
  return (
    <img
      src={upload ? resized(src, 1600) : src}
      srcSet={srcSet}
      sizes={srcSet ? sizes : undefined}
      alt={alt}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      fetchPriority={eager ? 'high' : undefined}
      className={className}
    />
  )
}

export const Chevron = () => (
  <svg className="chev" width="14" height="14" viewBox="0 0 14 14" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.6">
    <path d="M3 5l4 4 4-4" />
  </svg>
)

export const PhoneIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
    <path d="M5 3h4l2 5-2.5 1.5a11 11 0 005 5L15 12l5 2v4a2 2 0 01-2 2A16 16 0 013 5a2 2 0 012-2z" />
  </svg>
)

export const WhatsAppIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
    <path d="M12 2a10 10 0 00-8.6 15.1L2 22l5-1.3A10 10 0 1012 2zm0 18.2a8.2 8.2 0 01-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1112 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.5.1a6.7 6.7 0 01-3.3-2.9c-.3-.4.3-.4.7-1.3a.5.5 0 000-.5l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 00-.7.3 3 3 0 00-.9 2.2 5.2 5.2 0 001.1 2.7 11.8 11.8 0 004.5 4c1.7.7 2.3.8 3.2.6a2.7 2.7 0 001.8-1.2 2.2 2.2 0 00.1-1.2c0-.1-.2-.2-.4-.3z" />
  </svg>
)

export const Check = ({ draw }: { draw?: boolean }) => (
  <svg className={draw ? 'tick-draw' : undefined} width="44" height="44" viewBox="0 0 44 44" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="22" cy="22" r="20" strokeWidth="1.5" opacity="0.35" />
    <path d="M13 22.5l6 6 12-13" />
  </svg>
)

type Crumb = { label: string; to?: string }

/** The opening block of an inner page: breadcrumbs, the page heading, one sentence, optional actions. */
export function PageIntro({ crumbs, mark, title, lead, children }: { crumbs?: Crumb[]; mark?: ReactNode; title: string; lead?: string; children?: ReactNode }) {
  return (
    <section className="page-top pb-12 md:pb-16">
      <div className="container intro">
        {crumbs && crumbs.length > 0 && (
          <nav className="crumbs" aria-label="Breadcrumb">
            <ol>
              <li>
                <Link to="/">Home</Link>
              </li>
              {crumbs.map((c, i) => (
                <li key={i}>{c.to ? <Link to={c.to}>{c.label}</Link> : <span aria-current="page">{c.label}</span>}</li>
              ))}
            </ol>
          </nav>
        )}
        {mark}
        <h1 className="max-w-[20ch]" style={{ fontSize: 'clamp(2.5rem, 4.8vw, 4rem)' }}>
          {title}
        </h1>
        {lead && <p>{lead}</p>}
        {children}
      </div>
    </section>
  )
}

export function FaqList({ items }: { items: { q: string; a: string }[] }) {
  return (
    <div className="faq">
      {items.map((f) => (
        <details key={f.q}>
          <summary>
            {f.q}
            <Chevron />
          </summary>
          <div>{f.a}</div>
        </details>
      ))}
    </div>
  )
}

/** Product family cards: a photo, a name and one line each. */
export function FamilyCards({ items = families }: { items?: Family[] }) {
  return (
    <ul className="grid-cards list-none p-0 m-0" data-stagger>
      {items.map((f) => (
        <li key={f.slug} className="card" data-reveal>
          <div className="card__media">
            <Img src={f.image} alt={f.alt} sizes="(min-width: 64rem) 400px, 100vw" />
          </div>
          <Link to={familyHref(f)} className="card__title">
            {f.name}
          </Link>
          <p>{f.line}</p>
        </li>
      ))}
    </ul>
  )
}
