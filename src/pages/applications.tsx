import { Link } from '../lib/router'
import { applications, findProduct, productHref, projects, type Application } from '../lib/content'
import { Img, PageIntro } from '../components/ui'
import { QuoteSection } from '../components/quote-section'
import '../styles/glass.css'

export function ApplicationsIndex() {
  return (
    <>
      <PageIntro crumbs={[{ label: 'Applications' }]} title="Applications" lead="Each part of a building asks something different of its glass. Start from where the glass is going, and see which glass suits it and why." />
      <section className="pb-24">
        <div className="container">
          <ul className="grid-cards list-none p-0 m-0" data-stagger>
            {applications.map((a) => (
              <li key={a.slug} className="card" data-reveal>
                <div className="card__media">
                  <Img src={a.image} alt={a.alt} sizes="(min-width: 64rem) 400px, 100vw" />
                </div>
                <Link to={`/applications/${a.slug}`} className="card__title">
                  {a.name}
                </Link>
                <p>{a.demand}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>
      <QuoteSection pageName="Applications" />
    </>
  )
}

export function ApplicationPage({ application: a }: { application: Application }) {
  const recommended = a.recommended.map((r) => ({ ...r, product: findProduct(r.product) })).filter((r) => r.product)
  const slugs = recommended.map((r) => r.product!.slug)
  const used = projects.filter((p) => p.products.some((s) => slugs.includes(s)))

  return (
    <>
      <PageIntro crumbs={[{ label: 'Applications', to: '/applications' }, { label: a.name }]} title={`Glass for ${a.name.toLowerCase()}`} lead={a.demand}>
        <p>
          <a href="#quote" className="btn btn--primary">
            Get a quote
          </a>
        </p>
      </PageIntro>
      <div className="container">
        <div className="wide-media">
          <Img src={a.image} alt={a.alt} eager sizes="(min-width: 80rem) 1240px, 100vw" />
        </div>
      </div>

      <section className="section" aria-labelledby="rec-title">
        <div className="container">
          <div className="section-head" data-reveal>
            <h2 id="rec-title">Recommended glass</h2>
            <p>Typical build-ups for {a.name.toLowerCase()}. The right thickness for your project depends on size, fixing and loads, and is confirmed with your quotation.</p>
          </div>
          <ul className="recs" data-stagger>
            {recommended.map(({ product: p, buildup }) => (
              <li key={p!.slug} className="rec" data-reveal>
                <div className="rec__media">
                  <Img src={p!.image} alt={p!.alt} sizes="160px" />
                </div>
                <div className="grid gap-2 content-start">
                  <Link to={productHref(p!)} className="rec__name link">
                    {p!.name}
                  </Link>
                  <p>{buildup}</p>
                  <p className="small muted">{p!.summary}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {a.safety.length > 0 && (
        <section className="section section--tint" aria-labelledby="safety-title">
          <div className="container grid gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
            <h2 id="safety-title" data-reveal>
              Safety and code points
            </h2>
            <ul className="ticks" data-reveal>
              {a.safety.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <section className="section" aria-labelledby="used-title">
        <div className="container">
          <div className="flex flex-wrap items-end justify-between gap-6 mb-10">
            <h2 id="used-title">{used.length ? `Projects with glass for ${a.name.toLowerCase()}` : 'See it in use'}</h2>
            <Link to="/projects" className="link">
              {used.length ? 'All projects' : 'Browse the gallery'}
            </Link>
          </div>
          {used.length > 0 ? (
            <ul className="grid-cards list-none p-0 m-0">
              {used.slice(0, 3).map((p) => (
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
          ) : (
            <p className="muted">Our gallery shows {a.name.toLowerCase()} and other uses of glass and aluminium, grouped by application.</p>
          )}
        </div>
      </section>

      <QuoteSection pageName={`Glass for ${a.name.toLowerCase()}`} text={`Tell us about your ${a.name.toLowerCase()}: sizes, a drawing or a photo help us price it accurately.`} />
    </>
  )
}
