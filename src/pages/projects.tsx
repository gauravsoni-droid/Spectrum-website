import { useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Link } from '../lib/router'
import { findApplication, findProduct, gallery, productHref, projects, type Project } from '../lib/content'
import { Flip } from 'gsap/Flip'
import { gsap, reducedMotion } from '../lib/motion'
import { Img, PageIntro } from '../components/ui'
import { QuoteSection } from '../components/quote-section'
import '../styles/sections.css'

if (typeof window !== 'undefined') gsap.registerPlugin(Flip)

type Item = {
  key: string
  image: string
  alt: string
  title: string
  note: string
  href?: string
  application?: string
  products: string[]
  buildingType?: string
  city?: string
}

const productName = (slug: string) => findProduct(slug)?.name ?? slug

/** Real projects first; until the client adds them, representative images grouped by use. */
const items: Item[] = [
  ...projects.map((p) => ({
    key: p.slug,
    image: p.images[0],
    alt: p.alt,
    title: p.name,
    note: [p.city, p.buildingType].filter(Boolean).join(', '),
    href: `/projects/${p.slug}`,
    products: p.products.map(productName),
    buildingType: p.buildingType,
    city: p.city,
  })),
  ...gallery.map((g) => {
    const app = g.application ? (findApplication(g.application)?.name ?? g.application) : undefined
    return {
      key: g.image,
      image: g.image,
      alt: g.alt,
      title: app ?? 'Glass in use',
      note: 'Representative image',
      application: app,
      products: g.product ? [productName(g.product)] : [],
    }
  }),
]

type Filters = { application: string; product: string; buildingType: string; city: string }
const LABELS: Record<keyof Filters, string> = { application: 'Application', product: 'Product', buildingType: 'Building type', city: 'City' }

const options = (key: keyof Filters) =>
  [...new Set(items.flatMap((i) => (key === 'product' ? i.products : i[key] ? [i[key] as string] : [])))].sort()

const matches = (i: Item, f: Filters) =>
  (!f.application || i.application === f.application) &&
  (!f.product || i.products.includes(f.product)) &&
  (!f.buildingType || i.buildingType === f.buildingType) &&
  (!f.city || i.city === f.city)

export function ProjectsPage() {
  const [filters, setFilters] = useState<Filters>({ application: '', product: '', buildingType: '', city: '' })
  const [open, setOpen] = useState<Item | null>(null)
  const listRef = useRef<HTMLUListElement>(null)
  const dialogRef = useRef<HTMLDialogElement>(null)
  const flipState = useRef<Flip.FlipState | null>(null)
  const zoomState = useRef<Flip.FlipState | null>(null)

  // Only show a filter when the data has a real choice in it.
  const dims = useMemo(() => (Object.keys(LABELS) as (keyof Filters)[]).map((k) => [k, options(k)] as const).filter(([, o]) => o.length > 1), [])
  const shown = items.filter((i) => matches(i, filters)).length

  const change = (key: keyof Filters, value: string) => {
    if (!reducedMotion() && listRef.current) flipState.current = Flip.getState(listRef.current.children)
    setFilters((f) => ({ ...f, [key]: value }))
  }

  // Cards fade and rearrange when a filter changes.
  useLayoutEffect(() => {
    const state = flipState.current
    if (!state) return
    flipState.current = null
    Flip.from(state, {
      duration: 0.3,
      ease: 'power2.out',
      absolute: true,
      onEnter: (els) => gsap.fromTo(els, { opacity: 0 }, { opacity: 1, duration: 0.3 }),
      onLeave: (els) => gsap.to(els, { opacity: 0, duration: 0.3 }),
    })
  }, [filters])

  const zoom = (item: Item, img: HTMLImageElement) => {
    if (!reducedMotion()) zoomState.current = Flip.getState(img)
    setOpen(item)
  }

  // The photo grows to full screen from where it sat in the grid.
  useLayoutEffect(() => {
    const d = dialogRef.current
    if (!open || !d) return
    d.showModal()
    const big = d.querySelector<HTMLImageElement>('.lightbox__img')
    if (zoomState.current && big) Flip.from(zoomState.current, { targets: big, duration: 0.3, ease: 'power2.out', scale: true })
    zoomState.current = null
  }, [open])

  return (
    <>
      <PageIntro
        crumbs={[{ label: 'Projects' }]}
        title={projects.length ? 'Projects' : 'Glass in use'}
        lead={
          projects.length
            ? 'Buildings we have supplied, with the glass and aluminium used on each.'
            : 'How our kinds of glass are used, grouped by application. These are representative images, not Spectrum projects; our own project photographs will be added here.'
        }
      />
      <section className="pb-24">
        <div className="container">
          {dims.length > 0 && (
            <div className="gallery-filters">
              {dims.map(([key, opts]) => (
                <div key={key} className="field">
                  <label htmlFor={`filter-${key}`}>{LABELS[key]}</label>
                  <select id={`filter-${key}`} className="input" value={filters[key]} onChange={(e) => change(key, e.target.value)}>
                    <option value="">All</option>
                    {opts.map((o) => (
                      <option key={o}>{o}</option>
                    ))}
                  </select>
                </div>
              ))}
            </div>
          )}
          <p className="small muted mb-6" aria-live="polite">
            Showing {shown} of {items.length}
          </p>
          <ul ref={listRef} className="gallery">
            {items.map((i) => (
              <li key={i.key} className={`g-card ${matches(i, filters) ? '' : 'is-out'}`} data-flip-id={i.key}>
                <button type="button" onClick={(e) => zoom(i, e.currentTarget.querySelector('img')!)} aria-label={`View larger: ${i.alt}`}>
                  <Img src={i.image} alt={i.alt} sizes="(min-width: 64rem) 400px, 100vw" />
                </button>
                <span className="g-card__hint" aria-hidden="true">
                  Click here to view larger
                </span>
                <p>
                  {i.href ? (
                    <Link to={i.href} className="link">
                      {i.title}
                    </Link>
                  ) : (
                    <strong>{i.title}</strong>
                  )}
                  <br />
                  {[i.products.join(', '), i.note].filter(Boolean).join('. ')}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </section>
      {open && (
        <dialog ref={dialogRef} className="lightbox" aria-label={open.alt} onClose={() => setOpen(null)}>
          <div className="lightbox__bar">
            <button type="button" className="btn btn--light" onClick={() => dialogRef.current?.close()} autoFocus>
              Close
            </button>
          </div>
          <img className="lightbox__img" src={open.image} alt={open.alt} />
          <p className="lightbox__caption">
            {open.title}. {open.note}
          </p>
        </dialog>
      )}
      <QuoteSection pageName="Projects" title="Planning something similar?" />
    </>
  )
}

export function ProjectPage({ project }: { project: Project }) {
  const facts = [
    ['City', project.city],
    ['Year', project.year],
    ['Building type', project.buildingType],
    ['Approximate area', project.area],
  ].filter(([, v]) => v)
  return (
    <>
      <PageIntro crumbs={[{ label: 'Projects', to: '/projects' }, { label: project.name }]} title={project.name} lead={[project.city, project.buildingType].filter(Boolean).join(', ')} />
      <section className="pb-16">
        <div className="container project-gallery">
          {project.images.map((src, n) => (
            <div key={src} className="wide-media">
              <Img src={src} alt={n === 0 ? project.alt : `${project.name}, photo ${n + 1}`} eager={n === 0} sizes={n === 0 ? '(min-width: 80rem) 1240px, 100vw' : '50vw'} />
            </div>
          ))}
        </div>
      </section>
      <section className="section pt-0">
        <div className="container split">
          <div className="grid gap-8 content-start">
            {facts.length > 0 && (
              <dl className="facts">
                {facts.map(([k, v]) => (
                  <div key={k}>
                    <dt>{k}</dt>
                    <dd>{v}</dd>
                  </div>
                ))}
              </dl>
            )}
            {project.products.length > 0 && (
              <div className="grid gap-3">
                <h2 className="text-xl">Products supplied</h2>
                <ul className="ticks">
                  {project.products.map((slug) => {
                    const p = findProduct(slug)
                    return (
                      <li key={slug}>
                        {p ? (
                          <Link to={productHref(p)} className="link">
                            {p.name}
                          </Link>
                        ) : (
                          slug
                        )}
                      </li>
                    )
                  })}
                </ul>
              </div>
            )}
          </div>
          <div className="grid gap-6 content-start">
            <h2>What was needed</h2>
            <p className="muted">{project.story}</p>
            <p>
              <Link to="/quote" className="btn btn--primary">
                Ask for a similar job
              </Link>
            </p>
          </div>
        </div>
      </section>
    </>
  )
}
