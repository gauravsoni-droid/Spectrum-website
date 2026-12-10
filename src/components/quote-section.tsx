import { phoneHref, settings, whatsappHref } from '../lib/content'
import { QuoteForm } from './forms'
import { PhoneIcon, WhatsAppIcon } from './ui'

/** The quotation block that closes most pages: a short pitch and contact routes beside the form. */
export function QuoteSection({
  title = 'Get a quotation',
  text = 'Tell us what you need. Sizes or a drawing help us price it accurately.',
  product,
  family,
  pageName,
}: {
  title?: string
  text?: string
  product?: string
  family?: string
  pageName: string
}) {
  return (
    <section className="section section--tint" id="quote" aria-labelledby="quote-title">
      <div className="container grid gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16 items-start">
        <div className="grid gap-6 lg:sticky lg:top-[calc(var(--header-h)+32px)]" data-reveal>
          <h2 id="quote-title">{title}</h2>
          <p className="muted max-w-[42ch]">{text}</p>
          <div className="flex flex-wrap gap-3">
            <a className="btn btn--ghost" href={phoneHref}>
              <PhoneIcon /> {settings.phone}
            </a>
            <a className="btn btn--ghost" href={whatsappHref(pageName)} target="_blank" rel="noopener">
              <WhatsAppIcon /> WhatsApp
            </a>
          </div>
          <p className="small muted">
            Or write to{' '}
            <a className="link" href={`mailto:${settings.email}`}>
              {settings.email}
            </a>
          </p>
        </div>
        <div className="form-panel" data-reveal>
          <QuoteForm product={product} family={family} pageName={pageName} />
        </div>
      </div>
    </section>
  )
}
