import { Link } from '../lib/router'
import { families, familyHref, phoneHref, settings, whatsappHref } from '../lib/content'
import { PageIntro, PhoneIcon, WhatsAppIcon } from '../components/ui'
import { EnquiryForm, nameAndPhone } from '../components/forms'
import { QuoteSection } from '../components/quote-section'
import '../styles/pages.css'

// Services and offices as listed on the client's reference sheet.
const SERVICES = ['Faster delivery', 'Regional inventory', 'Technical assistance', 'Project based manufacturing', 'After sales support']
const OFFICES = ['Guwahati', 'Aizawl', 'Agartala', 'Imphal']

function Plants() {
  return (
    <ul className="plain-list">
      {settings.plants.map((p) => (
        <li key={p.slug}>
          <h3>{p.name}</h3>
          <p className="muted">{p.address || p.place}</p>
          <p className="small muted">Serves {p.serves.join(', ')}.</p>
          {p.note && <p className="small">{p.note}</p>}
          {p.mapUrl && (
            <p className="small">
              <a className="link" href={p.mapUrl} target="_blank" rel="noopener">
                Open {p.name} in maps
              </a>
            </p>
          )}
        </li>
      ))}
    </ul>
  )
}

export function AboutPage() {
  return (
    <>
      <PageIntro
        crumbs={[{ label: 'About us' }]}
        title="Glass and aluminium from one group, made in the Northeast"
        lead={`${settings.brand} is a brand of ${settings.owner}. We process architectural glass at two plants in Assam, and our sister brand ${settings.matrixName} makes the aluminium doors, windows and facades it goes into.`}
      />
      <section className="section pt-0">
        <div className="container split">
          <h2 data-reveal>What sets us apart</h2>
          <ul className="plain-list" data-stagger>
            <li data-reveal>
              <h3>One supplier for the whole opening</h3>
              <p className="muted">Glass and aluminium come from the same group, so one company is responsible for the finished window, door or facade.</p>
            </li>
            <li data-reveal>
              <h3>Large facade panels</h3>
              <p className="muted">A 2.8 × 5.0 m toughening furnace at Pathsala handles the large panels modern facades use.</p>
            </li>
            <li data-reveal>
              <h3>Processed close to your site</h3>
              <p className="muted">Local processing means shorter lead times and lower freight than glass trucked in from outside the region.</p>
            </li>
          </ul>
        </div>
      </section>
      <section className="section section--tint">
        <div className="container split">
          <div className="grid gap-4 content-start" data-reveal>
            <h2>Two plants in Assam</h2>
            <p className="muted">Between them, our plants at Sonai and Pathsala cover the whole of the Northeast.</p>
            <p>
              <Link to="/manufacturing" className="link">
                Manufacturing and quality
              </Link>
            </p>
          </div>
          <div data-reveal>
            <Plants />
            <p className="small muted mt-5">We also have offices in {OFFICES.slice(0, -1).join(', ')} and {OFFICES.at(-1)}.</p>
          </div>
        </div>
      </section>
      <section className="section">
        <div className="container split">
          <h2 data-reveal>How we work with you</h2>
          <div className="grid gap-8" data-reveal>
            <ul className="ticks">
              {SERVICES.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
            <div className="grid gap-3">
              <h3>What we make</h3>
              <ul className="pills">
                {families.map((f) => (
                  <li key={f.slug}>
                    <Link to={familyHref(f)}>{f.name}</Link>
                  </li>
                ))}
              </ul>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link to="/contact" className="btn btn--primary">
                Contact us
              </Link>
              <Link to="/company/careers" className="btn btn--quiet">
                Careers
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}

export function CareersPage() {
  return (
    <>
      <PageIntro
        crumbs={[{ label: 'About us', to: '/company' }, { label: 'Careers' }]}
        title="Work with us"
        lead="We process glass at our plants in Sonai and Pathsala, Assam, and supply builders and architects across the Northeast."
      />
      <section className="section pt-0">
        <div className="container grid gap-6 max-w-[760px] mx-0">
          <p>
            We do not have open positions listed here right now. If you would like to work with us, in production, sales or the office, send your CV and a few lines about yourself to{' '}
            <a className="link link--inline" href={`mailto:${settings.email}?subject=${encodeURIComponent('Job application')}`}>
              {settings.email}
            </a>
            . Tell us which plant you would prefer.
          </p>
          <p>
            <a className="btn btn--primary" href={`mailto:${settings.email}?subject=${encodeURIComponent('Job application')}`}>
              Email your CV
            </a>
          </p>
        </div>
      </section>
    </>
  )
}

export function ContactPage() {
  return (
    <>
      <PageIntro crumbs={[{ label: 'Contact' }]} title="Contact us" lead="Call, send a WhatsApp message or write to us, or book a visit to one of our plants.">
        <div className="flex flex-wrap gap-3">
          <a className="btn btn--primary" href={phoneHref}>
            <PhoneIcon /> {settings.phone}
          </a>
          <a className="btn btn--ghost" href={whatsappHref('Contact')} target="_blank" rel="noopener">
            <WhatsAppIcon /> WhatsApp
          </a>
          <a className="btn btn--ghost" href={`mailto:${settings.email}`}>
            {settings.email}
          </a>
        </div>
      </PageIntro>
      <section className="section pt-0">
        <div className="container split">
          <div className="grid gap-4 content-start" data-reveal>
            <h2>Our plants</h2>
            <p className="muted">Glass for your site comes from the plant nearest to it.</p>
          </div>
          <div data-reveal>
            <Plants />
          </div>
        </div>
      </section>
      <section className="section" id="visit" aria-labelledby="visit-title">
        <div className="container split items-start">
          <div className="grid gap-4 content-start" data-reveal>
            <h2 id="visit-title">Book a visit</h2>
            <p className="muted max-w-[42ch]">See our glass and how it is made. Pick a plant and a date, and we will confirm your visit by WhatsApp or phone.</p>
          </div>
          <div className="form-panel" data-reveal>
            <EnquiryForm
              name="visit"
              pageName="Book a visit"
              submitLabel="Request a visit"
              thanks={{ title: 'Thank you, we have your visit request.', text: 'We will confirm the date with you by WhatsApp or phone.' }}
              fields={[
                ...nameAndPhone,
                { name: 'location', label: 'Plant to visit', type: 'select', required: true, options: settings.plants.map((p) => `${p.name} (${p.place})`) },
                { name: 'date', label: 'Preferred date', type: 'date', required: true },
                { name: 'message', label: 'Anything we should know', type: 'textarea' },
              ]}
            />
          </div>
        </div>
      </section>
      <QuoteSection pageName="Contact" title="Need a price?" />
    </>
  )
}
