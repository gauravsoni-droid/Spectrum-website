import { Link } from '../lib/router'
import { aluminium, findProduct, phoneHref, productHref, settings, whatsappHref, type AluminiumSystem } from '../lib/content'
import { Img, PageIntro, PhoneIcon, WhatsAppIcon } from '../components/ui'
import { EnquiryForm, nameAndPhone } from '../components/forms'
import { QuoteSection } from '../components/quote-section'
import { FrameDrawing } from '../components/frame-drawing'
import '../styles/sections.css'

/** The Matrix Aluminium mark: the logo file once it is set in the content system, the name until then. */
function MatrixMark() {
  return settings.matrixLogo ? (
    <img src={settings.matrixLogo} alt={settings.matrixName} className="h-12 w-auto" />
  ) : (
    <p className="text-2xl uppercase tracking-[0.02em]" style={{ fontFamily: 'var(--font-display)' }}>{settings.matrixName}</p>
  )
}

const visitFields = [
  ...nameAndPhone,
  { name: 'location', label: 'Where to meet', type: 'select' as const, required: true, options: [...settings.plants.map((p) => p.name), 'At my site'] },
  { name: 'date', label: 'Preferred date', type: 'date' as const, required: true },
  { name: 'message', label: 'What would you like to see?', type: 'textarea' as const },
]

/** TOSTEM-style routes: a quotation, a quick question, or an appointment. */
function EnquiryRoutes({ pageName }: { pageName: string }) {
  return (
    <>
      <section className="section" aria-labelledby="routes-title">
        <div className="container">
          <h2 id="routes-title" className="mb-10">
            Three ways to start
          </h2>
          <ul className="routes" data-stagger>
            <li data-reveal>
              <h3>Get a quotation</h3>
              <p>Send sizes or a drawing and we will price the frames and the glass together.</p>
              <p>
                <a href="#quote" className="link">
                  Go to the quotation form
                </a>
              </p>
            </li>
            <li data-reveal>
              <h3>Ask a question</h3>
              <p>Not sure which system suits your opening? Call or message us.</p>
              <div className="flex flex-wrap gap-3">
                <a className="btn btn--quiet" href={phoneHref}>
                  <PhoneIcon /> Call
                </a>
                <a className="btn btn--quiet" href={whatsappHref(pageName)} target="_blank" rel="noopener">
                  <WhatsAppIcon /> WhatsApp
                </a>
              </div>
            </li>
            <li data-reveal>
              <h3>Book an appointment</h3>
              <p>Visit a plant, or have us come to your site to measure.</p>
              <p>
                <a href="#appointment" className="link">
                  Book a visit
                </a>
              </p>
            </li>
          </ul>
        </div>
      </section>
      <section className="section section--tint" id="appointment" aria-labelledby="appointment-title">
        <div className="container split">
          <div className="grid gap-4 content-start">
            <h2 id="appointment-title">Book an appointment</h2>
            <p className="muted">Pick a date and a place. We will confirm by WhatsApp or phone.</p>
          </div>
          <div className="form-panel">
            <EnquiryForm name="visit" fields={visitFields} submitLabel="Book the appointment" thanks={{ title: 'Thank you, we will confirm your appointment.' }} pageName={pageName} />
          </div>
        </div>
      </section>
      <QuoteSection family="aluminium" pageName={pageName} title="Get a quotation for windows, doors or facades" />
    </>
  )
}

export function AluminiumIndex() {
  const pageName = `${settings.matrixName} doors, windows and facades`
  return (
    <>
      <PageIntro crumbs={[{ label: 'Aluminium systems' }]} title="Aluminium doors, windows and facades" lead={`${settings.matrixName} is our sister brand. Its frames are glazed with our own glass, so one group supplies the whole opening.`}>
        <MatrixMark />
      </PageIntro>
      <section className="pb-16 md:pb-24">
        <div className="container">
          <ul className="grid-cards list-none p-0 m-0" data-stagger>
            {aluminium.map((s) => (
              <li key={s.slug} className="card" data-reveal>
                <div className="card__media">
                  <Img src={s.image} alt={s.alt} sizes="(min-width: 64rem) 400px, 100vw" />
                </div>
                <Link to={`/aluminium/${s.slug}`} className="card__title">
                  {s.name}
                </Link>
                <p>{s.summary}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>
      <section className="section section--tint" aria-labelledby="one-title">
        <div className="container split">
          <h2 id="one-title">Frame and glass from one group</h2>
          <div className="grid gap-5">
            <p className="muted">When the frame and the glass come from different suppliers, a leak or a misfit can fall between them. With {settings.matrixName} and Spectrum, one group answers for the finished window, door or facade.</p>
            <p className="muted">The glass is processed at our plants in Sonai and Pathsala, close to your site.</p>
          </div>
        </div>
      </section>
      <EnquiryRoutes pageName={pageName} />
    </>
  )
}

export function AluminiumPage({ system }: { system: AluminiumSystem }) {
  const pageName = `${settings.matrixName} ${system.name.toLowerCase()}`
  const glass = system.glass.map(findProduct).filter((p) => p !== undefined)
  return (
    <>
      <PageIntro crumbs={[{ label: 'Aluminium systems', to: '/aluminium' }, { label: system.name }]} title={`${settings.matrixName} ${system.name.toLowerCase()}`} lead={system.summary} />
      <section className="pb-16 md:pb-24">
        <div className="container">
          <div className="wide-media">
            <Img src={system.image} alt={system.alt} eager sizes="(min-width: 80rem) 1240px, 100vw" />
          </div>
        </div>
      </section>

      <section className="section pt-0" aria-labelledby="types-title">
        <div className="container split items-start">
          <div className="grid gap-6 content-start">
            <h2 id="types-title">Opening types</h2>
            <FrameDrawing kind={system.drawing} label={`Line drawing of an aluminium ${system.name.toLowerCase().replace(/s$/, '')} frame opening and closing`} />
          </div>
          <ul className="stack-list" data-stagger>
            {system.openingTypes.map((o) => (
              <li key={o.name} data-reveal>
                <h3>{o.name}</h3>
                <p>{o.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {system.series.length > 0 && (
        <section className="section section--tint" aria-labelledby="series-title">
          <div className="container">
            <h2 id="series-title" className="mb-10">
              Profile series
            </h2>
            <div className="grid gap-10 md:grid-cols-3" data-stagger>
              {system.series.map((s) => (
                <div key={s.name} className="grid gap-4 content-start" data-reveal>
                  <h3>{s.name}</h3>
                  <ul className="ticks">
                    {s.items.map((i) => (
                      <li key={i}>{i}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="section" aria-labelledby="options-title">
        <div className="container split">
          <h2 id="options-title">Glass, finishes and sizes</h2>
          <div className="grid gap-8">
            {glass.length > 0 && (
              <div className="grid gap-3">
                <h3>Glass options</h3>
                <ul className="ticks">
                  {glass.map((p) => (
                    <li key={p.slug}>
                      <Link to={productHref(p)} className="link">
                        {p.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {system.finishes.length > 0 && (
              <div className="grid gap-3">
                <h3>Finishes</h3>
                <ul className="pills">
                  {system.finishes.map((f) => (
                    <li key={f}>{f}</li>
                  ))}
                </ul>
              </div>
            )}
            {system.sizes && (
              <div className="grid gap-3">
                <h3>Sizes</h3>
                <p className="muted">{system.sizes}</p>
              </div>
            )}
            <p className="muted">Finishes, colours and the largest sizes depend on the profile series. Ask us for the options that suit your opening.</p>
          </div>
        </div>
      </section>

      <EnquiryRoutes pageName={pageName} />
    </>
  )
}
