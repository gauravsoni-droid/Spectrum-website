import { useState } from 'react'
import { Link } from '../lib/router'
import { applications, families, findApplication, glassFamilies, productHref, products, projects, settings, type Family, type Product } from '../lib/content'
import { FaqList, Img, PageIntro } from '../components/ui'
import { QuoteSection } from '../components/quote-section'
import { BuildUp } from '../components/buildup'
import { BreakSlider } from '../components/break-slider'
import { DoubleGlazing, Laminated } from '../components/glass-stages'
import { Switchable } from '../components/product-bands'
import '../styles/glass.css'

// Products with their own animated band from the home page (home.css styles it, scoped under .home). Their "Ask
// about…" button goes to this page's own quote form. EVA keeps the layer drawing: the band says PVB and autoclave.
const BANDS: Partial<Record<string, () => React.ReactElement>> = {
  'pvb-laminated-glass': () => <Laminated quote="#quote" />,
  'double-glazed-units': () => <DoubleGlazing quote="#quote" />,
  'switchable-glass': () => (
    <section className="band fresh" aria-label="Switchable glass">
      <div className="container">
        <Switchable page />
      </div>
    </section>
  ),
}

export function ProductCards({ items, reveal = true }: { items: Product[]; reveal?: boolean }) {
  return (
    <ul className="grid-cards list-none p-0 m-0" data-stagger={reveal || undefined}>
      {items.map((p) => (
        <li key={p.slug} className="card" data-reveal={reveal || undefined}>
          <div className="card__media">
            <Img src={p.image} alt={p.alt} sizes="(min-width: 64rem) 400px, 100vw" />
          </div>
          <Link to={productHref(p)} className="card__title">
            {p.name}
          </Link>
          <p>{p.summary}</p>
        </li>
      ))}
    </ul>
  )
}

export function GlassIndex() {
  const [family, setFamily] = useState('')
  const [app, setApp] = useState('')
  const shown = products.filter((p) => (!family || p.family === family) && (!app || p.applications.includes(app)))

  return (
    <>
      <PageIntro crumbs={[{ label: 'Glass products' }]} title="Glass products" lead="Toughened, insulating, laminated and decorative glass, and complete glass systems, processed at our two plants in Assam.">
        <p>
          <Link to="/find-your-glass" className="link">
            Not sure which glass you need? Find your glass
          </Link>
        </p>
      </PageIntro>
      <section className="pb-24">
        <div className="container">
          <div className="filters" role="group" aria-label="Filter products">
            <div className="field">
              <label htmlFor="f-family">Family</label>
              <select id="f-family" className="input" value={family} onChange={(e) => setFamily(e.target.value)}>
                <option value="">All families</option>
                {glassFamilies.map((f) => (
                  <option key={f.slug} value={f.slug}>
                    {f.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label htmlFor="f-app">Where it is used</label>
              <select id="f-app" className="input" value={app} onChange={(e) => setApp(e.target.value)}>
                <option value="">All applications</option>
                {applications.map((a) => (
                  <option key={a.slug} value={a.slug}>
                    {a.name}
                  </option>
                ))}
              </select>
            </div>
            <p className="small muted filters__count" aria-live="polite">
              {shown.length === 1 ? '1 product' : `${shown.length} products`}
            </p>
          </div>
          {shown.length ? (
            <ProductCards items={shown} reveal={false} />
          ) : (
            <p>
              No products match both choices.{' '}
              <button
                className="link bg-transparent border-0 p-0"
                onClick={() => {
                  setFamily('')
                  setApp('')
                }}
              >
                Show all products
              </button>
            </p>
          )}
          <p className="mt-16 muted">
            Looking for aluminium doors, windows and facades?{' '}
            <Link to="/aluminium" className="link link--inline">
              See {settings.matrixName}
            </Link>
          </p>
        </div>
      </section>
      <QuoteSection pageName="Glass products" />
    </>
  )
}

export function FamilyPage({ family }: { family: Family }) {
  const items = products.filter((p) => p.family === family.slug)
  return (
    <>
      <PageIntro crumbs={[{ label: 'Glass products', to: '/glass' }, { label: family.name }]} title={family.name} lead={family.line}>
        <p>
          <a href="#quote" className="btn btn--primary">
            Get a quote
          </a>
        </p>
      </PageIntro>
      <div className="container">
        <div className="wide-media">
          <Img src={family.image} alt={family.alt} eager sizes="(min-width: 80rem) 1240px, 100vw" />
        </div>
      </div>
      <section className="section">
        <div className="container grid gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
          <h2 data-reveal>About {family.name.toLowerCase()}</h2>
          <p className="lead-text" data-reveal>
            {family.intro}
          </p>
        </div>
      </section>
      {items.length > 0 && (
        <section className="section pt-0" aria-labelledby="family-products">
          <div className="container">
            <h2 id="family-products" className="mb-10" data-reveal>
              {items.length === 1 ? 'The product' : 'Products in this family'}
            </h2>
            <ProductCards items={items} />
          </div>
        </section>
      )}
      <QuoteSection family={family.slug} pageName={family.name} />
    </>
  )
}

const FACTS: [keyof Product['facts'], string][] = [
  ['thickness', 'Thickness range'],
  ['maxSize', 'Maximum size'],
  ['standard', 'Standard met'],
  ['leadTime', 'Typical lead time'],
]

const OPTIONS: [keyof Product['options'], string][] = [
  ['tints', 'Glass types and tints'],
  ['coatings', 'Coatings'],
  ['edges', 'Edge finishes'],
  ['holes', 'Holes and cut-outs'],
]

function related(product: Product) {
  const others = products.filter((p) => p.slug !== product.slug)
  const same = others.filter((p) => p.family === product.family)
  const shared = others.filter((p) => p.family !== product.family && p.applications.some((a) => product.applications.includes(a)))
  return [...same, ...shared].slice(0, 3)
}

export function ProductPage({ product }: { product: Product }) {
  const family = families.find((f) => f.slug === product.family)!
  const facts = FACTS.filter(([k]) => product.facts[k])
  const options = OPTIONS.filter(([k]) => product.options[k]?.length)
  const apps = product.applications.map(findApplication).filter((a) => a !== undefined)
  const toughened = product.family === 'toughened'
  const relatedProjects = projects.filter((p) => p.products.includes(product.slug))
  const Band = BANDS[product.slug]

  const spec: [string, string | undefined][] = [
    ['Product', product.name],
    ['Family', family.name],
    ...facts.map(([k, label]): [string, string | undefined] => [label, product.facts[k]]),
    ['Build-up', product.layers?.map((l) => l.label).join(' + ')],
    ...options.map(([k, label]): [string, string | undefined] => [label, product.options[k]?.join(', ')]),
    ['Used for', apps.map((a) => a.name).join(', ')],
  ]

  return (
    <>
      <PageIntro crumbs={[{ label: 'Glass products', to: '/glass' }, { label: family.name, to: `/glass/${family.slug}` }, { label: product.name }]} title={product.name} lead={product.summary}>
        <p>
          <a href="#quote" className="btn btn--primary">
            Get a quote
          </a>
        </p>
      </PageIntro>

      <div className="container">
        <div className="wide-media">
          <Img src={product.image} alt={product.alt} eager sizes="(min-width: 80rem) 1240px, 100vw" />
        </div>
        {facts.length > 0 && (
          <dl className="facts mt-10">
            {facts.map(([k, label]) => (
              <div key={k}>
                <dt>{label}</dt>
                <dd>{product.facts[k]}</dd>
              </div>
            ))}
          </dl>
        )}
      </div>

      <section className="section" aria-labelledby="about-title">
        <div className={`container product-about ${!Band && (product.layers || toughened) ? 'product-about--split' : ''}`}>
          <div className="product-about__text grid gap-6 content-start">
            <h2 id="about-title">What it is and how it is made</h2>
            <p className="lead-text">{product.about}</p>
          </div>
          {!Band && product.layers && <BuildUp layers={product.layers} name={product.name} />}
          {!Band && !product.layers && toughened && <BreakSlider />}
        </div>
      </section>

      {Band && (
        <div className="home">
          <Band />
        </div>
      )}

      {apps.length > 0 && (
        <section className={`section ${Band ? '' : 'pt-0'}`} aria-labelledby="uses-title">
          <div className="container">
            <h2 id="uses-title" className="mb-10" data-reveal>
              Where it is used
            </h2>
            <ul className="uses" data-stagger>
              {apps.map((a) => (
                <li key={a.slug} className="card" data-reveal>
                  <div className="card__media">
                    <Img src={a.image} alt={a.alt} sizes="(min-width: 64rem) 300px, 50vw" />
                  </div>
                  <Link to={`/applications/${a.slug}`} className="card__title">
                    {a.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {options.length > 0 && (
        <section className="section section--tint" aria-labelledby="options-title">
          <div className="container">
            <h2 id="options-title" className="mb-10" data-reveal>
              Options
            </h2>
            <div className="options" data-stagger>
              {options.map(([k, label]) => (
                <div key={k} data-reveal>
                  <h3 className="mb-4">{label}</h3>
                  <ul className="pills">
                    {product.options[k]!.map((o) => (
                      <li key={o}>{o}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="section print-spec" aria-labelledby="spec-title">
        <div className="container grid gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
          <div className="grid gap-6 content-start">
            <p className="print-only">
              <strong>{settings.brand}</strong>, a brand of {settings.owner}
            </p>
            <h2 id="spec-title">Specification</h2>
            <p className="muted screen-only">Everything we can confirm for this product. For sizes and thicknesses on your project, ask us for a quotation.</p>
            <p className="screen-only">
              {product.sheet ? (
                <a className="btn btn--quiet" href={product.sheet} download>
                  Download specification (PDF)
                </a>
              ) : (
                <button className="btn btn--quiet" onClick={() => window.print()}>
                  Save this specification as PDF
                </button>
              )}
            </p>
          </div>
          <div>
            <table className="spec">
              <caption className="visually-hidden">Specification of {product.name}</caption>
              <tbody>
                {spec
                  .filter(([, v]) => v)
                  .map(([k, v]) => (
                    <tr key={k}>
                      <th scope="row">{k}</th>
                      <td>{v}</td>
                    </tr>
                  ))}
              </tbody>
            </table>
            <p className="print-only small mt-6">
              Phone {settings.phone}
              <br />
              Email {settings.email}
              <br />
              {settings.siteUrl + productHref(product)}
            </p>
          </div>
        </div>
      </section>

      {product.faqs.length > 0 && (
        <section className="section pt-0" aria-labelledby="faq-title">
          <div className="container grid gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
            <h2 id="faq-title">Questions and answers</h2>
            <FaqList items={product.faqs} />
          </div>
        </section>
      )}

      <section className="section section--tint" aria-labelledby="related-title">
        <div className="container">
          {relatedProjects.length > 0 && (
            <div className="mb-20">
              <h2 className="mb-10">Projects using {product.name.toLowerCase()}</h2>
              <ul className="grid-cards list-none p-0 m-0">
                {relatedProjects.slice(0, 3).map((p) => (
                  <li key={p.slug} className="card">
                    <div className="card__media">
                      <Img src={p.images[0]} alt={p.alt} sizes="(min-width: 64rem) 400px, 100vw" />
                    </div>
                    <Link to={`/projects/${p.slug}`} className="card__title">
                      {p.name}
                    </Link>
                    <p>{p.city}</p>
                  </li>
                ))}
              </ul>
            </div>
          )}
          <div className="flex flex-wrap items-end justify-between gap-6 mb-10">
            <h2 id="related-title">Related products</h2>
            {relatedProjects.length === 0 && (
              <Link to="/projects" className="link">
                See glass in use
              </Link>
            )}
          </div>
          <ProductCards items={related(product)} />
        </div>
      </section>

      <QuoteSection product={product.name} family={product.family} pageName={product.name} text={`Ask for a price on ${product.name.toLowerCase()}. Sizes or a drawing help us quote accurately; or call ${settings.phone}.`} />
    </>
  )
}
