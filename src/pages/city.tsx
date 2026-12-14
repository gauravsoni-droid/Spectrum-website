import { Link } from '../lib/router'
import { applications, families, familyHref, phoneHref, plantBySlug, settings, whatsappHref, type City } from '../lib/content'
import { PageIntro, PhoneIcon, WhatsAppIcon } from '../components/ui'
import { QuoteSection } from '../components/quote-section'
import '../styles/pages.css'

// One local sentence per city, written only from known facts: which plant serves it and why.
// A city added in the content system without a line here simply gets the general text.
const NOTES: Record<string, string> = {
  guwahati: 'Our Pathsala plant is near Guwahati, so glass for the city is processed close by, including large toughened panels from the 2.8 x 5.0 m furnace there.',
  silchar: 'Our Sonai plant is near Silchar and serves the Barak Valley, so glass for Silchar is processed close to your site.',
  shillong: 'Shillong and the rest of Meghalaya are served from our Pathsala plant. In the cooler hill climate, double-glazed units help rooms hold their warmth.',
  aizawl: 'Aizawl and the rest of Mizoram are served from our Sonai plant in the Barak Valley.',
  agartala: 'Agartala and the rest of Tripura are served from our Sonai plant in the Barak Valley.',
  imphal: 'Imphal and the rest of Manipur are served from our Sonai plant in the Barak Valley.',
  kohima: 'Kohima and the rest of Nagaland are served from our Pathsala plant. In the hill climate, double-glazed units help rooms hold their warmth.',
  dimapur: 'Dimapur and the rest of Nagaland are served from our Pathsala plant.',
  itanagar: 'Itanagar and the rest of Arunachal Pradesh are served from our Pathsala plant.',
  gangtok: 'Gangtok and the rest of Sikkim are served from our Pathsala plant. In the cold hill climate, double-glazed units help rooms hold their warmth.',
  dibrugarh: 'Dibrugarh is served from our Pathsala plant, which supplies the whole of Assam outside the Barak Valley.',
  jorhat: 'Jorhat is served from our Pathsala plant, which supplies the whole of Assam outside the Barak Valley.',
}

export function CityPage({ city }: { city: City }) {
  const plant = plantBySlug(city.plant)
  const pageName = `Glass in ${city.name}`
  return (
    <>
      <PageIntro
        crumbs={[{ label: 'Contact', to: '/contact' }, { label: city.name }]}
        title={`Toughened and safety glass in ${city.name}`}
        lead={`Toughened, laminated and insulating glass, and ${settings.matrixName} windows, doors and facades, supplied to ${city.name}, ${city.state}, from our plants in Assam.`}
      >
        <div className="flex flex-wrap gap-3">
          <Link to="/quote" className="btn btn--primary">
            Get a quote
          </Link>
          <a className="btn btn--ghost" href={phoneHref}>
            <PhoneIcon /> Call
          </a>
          <a className="btn btn--ghost" href={whatsappHref(pageName)} target="_blank" rel="noopener">
            <WhatsAppIcon /> WhatsApp
          </a>
        </div>
      </PageIntro>

      <section className="section section--tint">
        <div className="container split">
          <h2 data-reveal>{plant ? `Supplied from our ${plant.name.toLowerCase()}` : `Supplied from Assam`}</h2>
          <div className="grid gap-6" data-reveal>
            <p>{NOTES[city.slug] ?? `${city.name} is supplied from our plants in Assam.`}</p>
            {plant && (
              <p className="muted">
                The {plant.name.toLowerCase()} at {plant.place} serves {plant.serves.join(', ')}. Processing in the Northeast means shorter lead times and lower freight than glass trucked in from outside the region.
              </p>
            )}
            <p className="muted">Glass and aluminium come from the same group, so one supplier is responsible for the whole opening, from the glass to the frame.</p>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container cols-2">
          <div className="grid gap-4 content-start" data-reveal>
            <h2>What we supply to {city.name}</h2>
            <ul className="plain-list">
              {families.map((f) => (
                <li key={f.slug}>
                  <Link to={familyHref(f)} className="link">
                    {f.name}
                  </Link>
                  <p className="small muted">{f.line}</p>
                </li>
              ))}
            </ul>
          </div>
          <div className="grid gap-4 content-start" data-reveal>
            <h2>Where it is used</h2>
            <ul className="pills">
              {applications.map((a) => (
                <li key={a.slug}>
                  <Link to={`/applications/${a.slug}`}>{a.name}</Link>
                </li>
              ))}
            </ul>
            <p className="muted mt-4">
              Not sure which glass you need?{' '}
              <Link to="/find-your-glass" className="link link--inline">
                Find your glass
              </Link>
            </p>
          </div>
        </div>
      </section>

      <QuoteSection pageName={pageName} title={`Get a quotation for ${city.name}`} text={`Send your sizes or a drawing and tell us your site is in ${city.name}. We will price it from the nearest plant.`} />
    </>
  )
}
