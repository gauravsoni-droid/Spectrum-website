import { Link } from '../lib/router'
import { certifications, phoneHref, settings, whatsappHref } from '../lib/content'
import { PageIntro, PhoneIcon, WhatsAppIcon } from '../components/ui'
import { QuoteSection } from '../components/quote-section'
import { ServiceMap } from '../components/service-map'
import { Process } from './home'
import '../styles/sections.css'

export type Topic = { slug: 'plants' | 'machinery' | 'process' | 'certifications'; title: string; description: string; lead: string }

export const MANUFACTURING: Topic[] = [
  {
    slug: 'plants',
    title: 'Our plants',
    description: 'Our glass processing plants at Sonai, near Silchar, and Pathsala, near Guwahati, and the parts of the Northeast each one serves.',
    lead: 'Two glass processing plants in Assam, each serving its own part of the Northeast.',
  },
  {
    slug: 'machinery',
    title: 'Machinery',
    description: 'The tempering furnace, edging machine and lamination lines our glass is processed on.',
    lead: 'The machines our glass is cut, edged, toughened and laminated on.',
  },
  {
    slug: 'process',
    title: 'Our process',
    description: 'The six steps every panel of Spectrum safety glass goes through, from cutting to dispatch.',
    lead: 'Six steps take a sheet of glass to a finished, checked panel of safety glass.',
  },
  {
    slug: 'certifications',
    title: 'Certifications and test reports',
    description: 'Test reports and certification documents for Spectrum Safety Glass products.',
    lead: 'Test reports and certificates for our glass.',
  },
]

// From the Spectrum reference sheets. The furnace size comes from the brief; which plant holds the
// other machines is not yet confirmed, so no plant is named for them.
const MACHINES = [
  {
    name: 'Easttec tempering furnace',
    line: 'Precision tempering for strength and safety.',
    points: ['High performance heating', 'Consistent quality', 'Energy efficient', 'Superior flatness'],
  },
  {
    name: 'Yuanbo automatic double edger',
    line: '22 motors, high precision, superior finish.',
    points: ['22 spindle motors', 'Servo control system', 'High speed processing', 'Perfect edge quality'],
  },
  {
    name: 'EVA lamination line',
    line: 'Reliable lamination for safety and design.',
    points: ['Double layer technology', 'Uniform heating', 'Bubble free lamination', 'High optical clarity'],
  },
  {
    name: 'PVB autoclave line',
    line: 'Bonds glass to a PVB interlayer under heat and pressure, for PVB laminated glass.',
    points: [],
  },
]

function Plants() {
  return (
    <>
      <section className="pb-16 md:pb-24">
        <div className="container split split--map items-start">
          <ServiceMap />
          <ul className="stack-list">
            {settings.plants.map((p) => (
              <li key={p.slug} className="!gap-3">
                <h2 className="text-2xl">{p.name}</h2>
                <p>{p.address || p.place}</p>
                {p.note && <p>{p.note}</p>}
                <p>Serves {p.serves.join(', ')}.</p>
                {p.mapUrl && (
                  <p>
                    <a className="link" href={p.mapUrl} target="_blank" rel="noopener">
                      Open {p.name} in maps
                    </a>
                  </p>
                )}
              </li>
            ))}
          </ul>
        </div>
      </section>
      <section className="section section--tint" aria-labelledby="tour-title">
        <div className="container split">
          <div className="grid gap-4 content-start">
            <h2 id="tour-title">Inside the plants</h2>
            <p className="muted">
              Want to see the plant for yourself?{' '}
              <Link to="/contact" className="link">
                Book a visit
              </Link>
              .
            </p>
          </div>
          <div className="slot">Photographs and a short video tour of both plants will be added here.</div>
        </div>
      </section>
    </>
  )
}

function Machinery() {
  return (
    <section className="pb-16 md:pb-24">
      <div className="container split items-start">
        <div className="grid gap-4 content-start">
          <p className="figure text-[var(--color-accent)] text-5xl font-semibold tracking-tight">2.8 x 5.0 m</p>
          <p className="muted max-w-[36ch]">The bed of our toughening furnace at Pathsala, large enough for big facade panels.</p>
        </div>
        <ul className="stack-list" data-stagger>
          {MACHINES.map((m) => (
            <li key={m.name} className="!gap-3" data-reveal>
              <h2 className="text-2xl">{m.name}</h2>
              <p>{m.line}</p>
              {m.points.length > 0 && (
                <ul className="pills mt-2">
                  {m.points.map((pt) => (
                    <li key={pt}>{pt}</li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

function Certifications() {
  return (
    <section className="pb-16 md:pb-24">
      <div className="container split">
        <h2>Documents</h2>
        {certifications.length ? (
          <ul className="stack-list">
            {certifications.map((c) => (
              <li key={c.title}>
                {c.file ? (
                  <a className="link" href={c.file} target="_blank" rel="noopener">
                    {c.title}
                  </a>
                ) : (
                  <h3>{c.title}</h3>
                )}
                {c.note && <p>{c.note}</p>}
              </li>
            ))}
          </ul>
        ) : (
          <div className="grid gap-5">
            <p className="muted">Test reports and certificates are available on request. Tell us which product you need them for.</p>
            <div className="flex flex-wrap gap-3">
              <a className="btn btn--quiet" href={phoneHref}>
                <PhoneIcon /> Call
              </a>
              <a className="btn btn--quiet" href={whatsappHref('Certifications and test reports')} target="_blank" rel="noopener">
                <WhatsAppIcon /> WhatsApp
              </a>
              <a className="btn btn--quiet" href={`mailto:${settings.email}?subject=Test%20reports%20and%20certificates`}>
                Email us
              </a>
            </div>
          </div>
        )}
      </div>
    </section>
  )
}

export function ManufacturingIndex() {
  return (
    <>
      <PageIntro crumbs={[{ label: 'Manufacturing and quality' }]} title="Manufacturing and quality" lead="We process our glass at two plants in Assam: Sonai, near Silchar, and Pathsala, near Guwahati. Local processing means shorter lead times and lower freight." />
      <section className="pb-16 md:pb-24">
        <div className="container">
          <ul className="tiles" data-stagger>
            {MANUFACTURING.map((t) => (
              <li key={t.slug} className="tile" data-reveal>
                <Link to={`/manufacturing/${t.slug}`}>{t.title}</Link>
                <p>{t.lead}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>
      <section className="section section--tint" aria-labelledby="area-title">
        <div className="container split split--map items-center">
          <ServiceMap />
          <div className="grid gap-4 content-start">
            <h2 id="area-title">Close to your site</h2>
            {settings.plants.map((p) => (
              <p key={p.slug} className="muted">
                {p.name} serves {p.serves.join(', ')}.
              </p>
            ))}
          </div>
        </div>
      </section>
      <QuoteSection pageName="Manufacturing and quality" />
    </>
  )
}

export function ManufacturingPage({ topic }: { topic: Topic }) {
  return (
    <>
      <PageIntro crumbs={[{ label: 'Manufacturing and quality', to: '/manufacturing' }, { label: topic.title }]} title={topic.title} lead={topic.lead} />
      {topic.slug === 'plants' && <Plants />}
      {topic.slug === 'machinery' && <Machinery />}
      {topic.slug === 'process' && <Process />}
      {topic.slug === 'certifications' && <Certifications />}
      <QuoteSection pageName={topic.title} />
    </>
  )
}
