import { useEffect, useState } from 'react'
import { Link } from '../lib/router'
import { PageIntro } from '../components/ui'
import { QuoteForm } from '../components/forms'
import { phoneHref, settings, whatsappHref } from '../lib/content'

/** "Ask about…" links arrive as /quote?product=Switchable%20glass (and optionally &family=<slug>). Read after hydration,
 *  so the prerendered page matches; the form is then drawn again with the values. */
function useQuoteParams() {
  const [q, setQ] = useState<{ product?: string; family?: string }>({})
  useEffect(() => {
    const s = new URLSearchParams(location.search)
    const clean = (v: string | null) => v?.trim().slice(0, 80) || undefined
    setQ({ product: clean(s.get('product')), family: clean(s.get('family')) })
  }, [])
  return q
}

export function QuotePage() {
  const { product, family } = useQuoteParams()
  return (
    <>
      <PageIntro crumbs={[{ label: 'Get a quote' }]} title="Get a quotation" lead="Tell us what you need. Your name, phone and product are enough to start; sizes or a drawing help us price it accurately." />
      <section className="pb-24">
        <div className="container grid gap-10 lg:grid-cols-[minmax(0,7fr)_minmax(0,4fr)] items-start">
          <div className="form-panel grid gap-6">
            {product && <p className="eyebrow">Asking about: {product}</p>}
            <QuoteForm key={`${product}|${family}`} product={product} family={family} pageName="Get a quote" />
          </div>
          <aside className="grid gap-4 content-start">
            <h2 className="text-xl">Prefer to talk?</h2>
            <p className="muted">
              Call{' '}
              <a className="link link--inline" href={phoneHref}>
                {settings.phone}
              </a>{' '}
              or{' '}
              <a className="link link--inline" href={whatsappHref('Get a quote')} target="_blank" rel="noopener">
                message us on WhatsApp
              </a>
              .
            </p>
            <p className="muted">
              Dealers and fabricators can use the{' '}
              <Link to="/professionals/dealers-and-fabricators" className="link link--inline">
                trade enquiry form
              </Link>
              .
            </p>
          </aside>
        </div>
      </section>
    </>
  )
}

export function NotFound() {
  return (
    <PageIntro title="We could not find that page" lead="The address may have changed. Try our products, or ask us directly.">
      <div className="flex flex-wrap gap-3">
        <Link to="/glass" className="btn btn--primary">
          View products
        </Link>
        <Link to="/" className="btn btn--quiet">
          Go to the home page
        </Link>
      </div>
    </PageIntro>
  )
}
