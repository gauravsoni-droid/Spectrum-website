import { useEffect, useState } from 'react'
import { Link } from '../lib/router'
import { downloads, settings } from '../lib/content'
import { track } from '../lib/track'
import { PageIntro } from '../components/ui'
import { EnquiryForm, glassFamilyNames, nameAndPhone, ROLES } from '../components/forms'
import { QuoteSection } from '../components/quote-section'
import '../styles/sections.css'

export type Audience = { slug: string; title: string; description: string; name: string; lead: string; points: string[] }

export const AUDIENCES: Audience[] = [
  {
    slug: 'architects',
    name: 'Architects and interior designers',
    title: 'For architects and interior designers',
    description: 'Specification sheets, glass samples and help choosing the right glass build-up for your design.',
    lead: 'Specification sheets, samples, and help choosing the right glass for each part of your design.',
    points: [
      'Glass and aluminium frames from one group, so one supplier answers for the whole opening.',
      'Large toughened panels up to 2.8 x 5.0 m from our furnace at Pathsala.',
      'Toughened, laminated, insulating, decorative and processed glass, made to your drawings.',
    ],
  },
  {
    slug: 'builders',
    name: 'Builders and developers',
    title: 'For builders and developers',
    description: 'Glass and aluminium for your projects from two plants in Assam, with shorter lead times and lower freight.',
    lead: 'Glass and aluminium for your buildings from two plants in Assam, close to your sites.',
    points: [
      'Local processing at Sonai and Pathsala means shorter lead times and lower freight than glass trucked in from outside the region.',
      'Windows, doors, facades and the glass in them from one group, so one supplier is responsible for the whole opening.',
      'Large facade panels toughened at Pathsala, up to 2.8 x 5.0 m.',
    ],
  },
  {
    slug: 'dealers-and-fabricators',
    name: 'Dealers and fabricators',
    title: 'For dealers and fabricators',
    description: 'Trade supply of processed glass for glass dealers and aluminium fabricators across the Northeast.',
    lead: 'Processed glass for glass dealers and aluminium fabricators across the Northeast, cut and finished to your sizes.',
    points: [
      'Toughened, laminated and insulating glass, with holes, cut-outs and edge work done before toughening.',
      'Two plants in Assam: Sonai serves the Barak Valley, Mizoram, Tripura and Manipur; Pathsala serves the rest of Assam, Meghalaya, Nagaland, Arunachal Pradesh and Sikkim.',
      'A trade contact for your enquiries.',
    ],
  },
]

const UNLOCK = 'spectrum-downloads'

/** Brochures and specification sheets. Name and phone are asked for once, then every file opens. */
function Downloads({ pageName }: { pageName: string }) {
  const [unlocked, setUnlocked] = useState(false)
  useEffect(() => setUnlocked(sessionStorage.getItem(UNLOCK) === '1'), [])

  if (!downloads.length)
    return (
      <div className="grid gap-4">
        <p className="muted">Brochures and specification sheets are being prepared and will be listed here. Ask us for the one you need and we will send it.</p>
        <p>
          <Link to="/quote" className="link">
            Ask for a specification sheet
          </Link>
        </p>
      </div>
    )

  return (
    <div className="grid gap-8">
      <ul className="stack-list">
        {downloads.map((d) => (
          <li key={d.file} className="!flex flex-wrap items-center justify-between gap-4">
            <span>
              <strong className="font-semibold">{d.title}</strong>
              {d.kind && <span className="muted small"> {d.kind}</span>}
            </span>
            {unlocked && (
              <a className="btn btn--quiet" href={d.file} download onClick={() => track('download', { file: d.title })}>
                Download
              </a>
            )}
          </li>
        ))}
      </ul>
      {!unlocked && (
        <div className="form-panel">
          <p className="mb-6">Tell us who you are and every download opens.</p>
          <EnquiryForm
            name="download"
            fields={nameAndPhone}
            submitLabel="Show the downloads"
            thanks={{ title: 'Thank you. The downloads are open.' }}
            pageName={pageName}
            extra={{ file: 'All downloads' }}
            onDone={() => {
              sessionStorage.setItem(UNLOCK, '1')
              setUnlocked(true)
            }}
          />
        </div>
      )}
    </div>
  )
}

const sampleFields = [
  ...nameAndPhone,
  { name: 'email', label: 'Email', type: 'email' as const, autoComplete: 'email' },
  { name: 'company', label: 'Practice or company', autoComplete: 'organization' },
  { name: 'product', label: 'Glass you would like to see', type: 'select' as const, required: true, options: glassFamilyNames() },
  { name: 'address', label: 'Delivery address', type: 'textarea' as const, required: true },
  { name: 'message', label: 'Project or notes', type: 'textarea' as const },
]

const tradeFields = [
  ...nameAndPhone,
  { name: 'email', label: 'Email', type: 'email' as const, autoComplete: 'email' },
  { name: 'company', label: 'Business name', required: true, autoComplete: 'organization' },
  { name: 'city', label: 'City', required: true, autoComplete: 'address-level2' },
  { name: 'role', label: 'You are a', type: 'select' as const, required: true, options: ['Glass dealer', 'Aluminium fabricator', ROLES[5]] },
  { name: 'message', label: 'What do you need?', type: 'textarea' as const, hint: 'Products, typical sizes and monthly quantities help us reply quickly.' },
]

export function ProfessionalsIndex() {
  return (
    <>
      <PageIntro crumbs={[{ label: 'For professionals' }]} title="For professionals" lead="Choose who you are and we will show you what helps most: specifications, samples or trade supply." />
      <section className="pb-16 md:pb-24">
        <div className="container">
          <ul className="tiles" data-stagger>
            {AUDIENCES.map((a) => (
              <li key={a.slug} className="tile" data-reveal>
                <Link to={`/professionals/${a.slug}`}>{a.name}</Link>
                <p>{a.description}</p>
              </li>
            ))}
            <li className="tile" data-reveal>
              <Link to="/find-your-glass">Not sure which glass to use?</Link>
              <p>Answer a few questions and get a recommended glass.</p>
            </li>
          </ul>
        </div>
      </section>
      <section className="section section--tint" aria-labelledby="downloads-title">
        <div className="container split">
          <h2 id="downloads-title">Brochures and specification sheets</h2>
          <Downloads pageName="For professionals" />
        </div>
      </section>
      <QuoteSection pageName="For professionals" />
    </>
  )
}

export function ProfessionalPage({ audience }: { audience: Audience }) {
  return (
    <>
      <PageIntro crumbs={[{ label: 'For professionals', to: '/professionals' }, { label: audience.name }]} title={audience.title} lead={audience.lead} />
      <section className="pb-16 md:pb-24">
        <div className="container split">
          <h2>What we offer you</h2>
          <div className="grid gap-8">
            <ul className="ticks">
              {audience.points.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
            <div className="flex flex-wrap gap-x-8 gap-y-3">
              <Link to="/glass" className="link">
                Browse the glass catalogue
              </Link>
              <Link to="/aluminium" className="link">
                {settings.matrixName} systems
              </Link>
              <Link to="/manufacturing" className="link">
                Our plants and machinery
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="section section--tint" aria-labelledby="downloads-title">
        <div className="container split">
          <h2 id="downloads-title">Specification downloads</h2>
          <Downloads pageName={audience.title} />
        </div>
      </section>

      {audience.slug === 'architects' && (
        <section className="section" aria-labelledby="sample-title">
          <div className="container split">
            <div className="grid gap-4 content-start">
              <h2 id="sample-title">Request a sample</h2>
              <p className="muted">See and handle the glass before you specify it. Choose a family and tell us where to send it.</p>
            </div>
            <div className="form-panel">
              <EnquiryForm name="sample" fields={sampleFields} submitLabel="Request the sample" thanks={{ title: 'Thank you, we have your sample request.' }} pageName={audience.title} />
            </div>
          </div>
        </section>
      )}

      {audience.slug === 'dealers-and-fabricators' ? (
        <section className="section" aria-labelledby="trade-title">
          <div className="container split">
            <div className="grid gap-4 content-start">
              <h2 id="trade-title">Trade enquiry</h2>
              <p className="muted">This form goes to our trade sales contact, not the general sales desk.</p>
            </div>
            <div className="form-panel">
              <EnquiryForm name="trade" fields={tradeFields} submitLabel="Send the trade enquiry" thanks={{ title: 'Thank you, our trade team has your enquiry.' }} pageName={audience.title} />
            </div>
          </div>
        </section>
      ) : (
        <QuoteSection pageName={audience.title} />
      )}
    </>
  )
}

