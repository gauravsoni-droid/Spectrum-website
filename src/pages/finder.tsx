import { useState } from 'react'
import { Link } from '../lib/router'
import { findProduct, productHref } from '../lib/content'
import { Img, PageIntro } from '../components/ui'
import '../styles/glass.css'

type Answers = { where?: string; need?: string; size?: string; overhead?: string }

const QUESTIONS: { key: keyof Answers; title: string; options: [string, string][]; optional?: boolean }[] = [
  {
    key: 'where',
    title: 'Where will the glass go?',
    options: [
      ['facade', 'Facade or outside wall'],
      ['window', 'Window or door'],
      ['shopfront', 'Shopfront'],
      ['railing', 'Railing or balcony'],
      ['shower', 'Shower'],
      ['partition', 'Partition or interior'],
      ['canopy', 'Canopy or skylight'],
    ],
  },
  {
    key: 'need',
    title: 'What matters most?',
    options: [
      ['safety', 'Safety if it breaks'],
      ['comfort', 'Keeping heat and noise out'],
      ['privacy', 'Privacy'],
      ['large', 'Large panels'],
      ['looks', 'A clean, clear look'],
    ],
  },
  {
    key: 'size',
    title: 'How big is the largest pane?',
    optional: true,
    options: [
      ['small', 'Smaller than a door'],
      ['medium', 'About door size'],
      ['big', 'Larger than a door'],
      ['unsure', 'Not sure yet'],
    ],
  },
  {
    key: 'overhead',
    title: 'If it broke, could glass fall on people, or people fall through it?',
    optional: true,
    options: [
      ['yes', 'Yes'],
      ['no', 'No'],
      ['unsure', 'Not sure'],
    ],
  },
]

/** Simple rules from where the glass goes and what matters most. Returns product slugs, best first, and why. */
export function recommend(a: Answers): { slugs: string[]; why: string } | null {
  if (!a.where || !a.need) return null
  const drop = a.overhead === 'yes'
  const big = a.size === 'big' || a.need === 'large'
  switch (a.where) {
    case 'canopy':
      return { slugs: ['pvb-laminated-glass', 'canopies-and-spider-glazing'], why: 'Overhead glass must be laminated, so a broken panel stays up.' }
    case 'shower':
      return a.need === 'privacy'
        ? { slugs: ['shower-enclosures', 'frosted-sandblasted-glass'], why: 'A toughened enclosure, with frosted glass for privacy.' }
        : { slugs: ['shower-enclosures', 'hinges-and-fittings'], why: 'Shower glass should always be toughened, with fittings drilled to match.' }
    case 'railing':
      return drop || a.need === 'safety'
        ? { slugs: ['pvb-laminated-glass', 'glass-railings'], why: 'Where a broken panel would leave a drop unguarded, laminated toughened glass keeps the railing in place.' }
        : { slugs: ['glass-railings', 'toughened-glass'], why: 'Toughened glass in a railing system with posts or a handrail.' }
    case 'partition':
      if (a.need === 'privacy') return { slugs: ['frosted-sandblasted-glass', 'glass-partitions'], why: 'Frosted glass gives privacy and still lets the light through.' }
      if (a.need === 'comfort') return { slugs: ['eva-laminated-glass', 'glass-partitions'], why: 'Laminated glass keeps sound in better than a single toughened pane.' }
      return { slugs: ['glass-partitions', 'toughened-glass'], why: 'Toughened glass partitions keep a space open and safe.' }
    case 'shopfront':
      if (a.need === 'safety' || drop) return { slugs: ['pvb-laminated-glass', 'large-panel-toughened-glass'], why: 'Laminated glass holds together when broken, which keeps a shop secure.' }
      return big
        ? { slugs: ['large-panel-toughened-glass', 'glass-processing'], why: 'Large toughened panes show off the shop, toughened locally at Pathsala.' }
        : { slugs: ['toughened-glass', 'glass-processing'], why: 'Toughened glass is safe at street level, with holes made for the door fittings.' }
    case 'facade':
      if (drop || a.need === 'safety') return { slugs: ['pvb-laminated-glass', 'double-glazed-units'], why: 'Laminated glass stays in place if it breaks, important above streets and entrances.' }
      if (a.need === 'comfort') return { slugs: ['double-glazed-units', 'large-panel-toughened-glass'], why: 'Double-glazed units cut the heat and noise coming through a facade.' }
      return { slugs: ['large-panel-toughened-glass', 'double-glazed-units'], why: 'Facades use large, flat toughened panels, which our Pathsala furnace can make.' }
    default: // window or door
      if (a.need === 'comfort') return { slugs: ['double-glazed-units', 'pvb-laminated-glass'], why: 'Double-glazed units keep heat and noise out of the room.' }
      if (a.need === 'privacy') return { slugs: ['frosted-sandblasted-glass', 'toughened-glass'], why: 'Frosted glass gives privacy and still lets the light in.' }
      if (a.need === 'safety' || drop) return { slugs: ['pvb-laminated-glass', 'toughened-glass'], why: 'Laminated glass stays in the frame when broken, safer and more secure.' }
      return big
        ? { slugs: ['large-panel-toughened-glass', 'double-glazed-units'], why: 'Large toughened panes for tall windows and sliding doors.' }
        : { slugs: ['toughened-glass', 'double-glazed-units'], why: 'Toughened glass is the safe, clear choice for windows and doors.' }
  }
}

export function FindYourGlass() {
  const [answers, setAnswers] = useState<Answers>({})
  const result = recommend(answers)
  const picks = result?.slugs.map(findProduct).filter((p) => p !== undefined) ?? []
  const [best, ...also] = picks

  return (
    <>
      <PageIntro crumbs={[{ label: 'Glass products', to: '/glass' }, { label: 'Find your glass' }]} title="Find your glass" lead="Answer a few questions and we will suggest a glass for your project. The last two are optional." />
      <section className="pb-24">
        <div className="container finder">
          <form className="finder__questions" onSubmit={(e) => e.preventDefault()}>
            {QUESTIONS.map((q, i) => (
              <fieldset key={q.key} className="finder__q">
                <legend>
                  <span className="muted">{i + 1}.</span> {q.title} {q.optional && <span className="hint">(optional)</span>}
                </legend>
                <div className="choices">
                  {q.options.map(([value, label]) => (
                    <label key={value} className="choice">
                      <input type="radio" name={q.key} value={value} checked={answers[q.key] === value} onChange={() => setAnswers((s) => ({ ...s, [q.key]: value }))} />
                      <span>{label}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
            ))}
          </form>
          <div className="finder__result" aria-live="polite">
            {best ? (
              <div className="form-panel grid gap-5">
                <div className="card__media">
                  <Img src={best.image} alt={best.alt} sizes="(min-width: 64rem) 420px, 100vw" />
                </div>
                <h2 className="text-2xl">Our suggestion: {best.name}</h2>
                <p>{result!.why}</p>
                <div className="flex flex-wrap gap-3">
                  <Link to={`${productHref(best)}#quote`} className="btn btn--primary">
                    Get a quote
                  </Link>
                  <Link to={productHref(best)} className="btn btn--quiet">
                    About this glass
                  </Link>
                </div>
                {also.length > 0 && (
                  <p className="small muted">
                    Also worth a look:{' '}
                    {also.map((p, i) => (
                      <span key={p.slug}>
                        {i > 0 && ', '}
                        <Link to={productHref(p)} className="link link--inline">
                          {p.name}
                        </Link>
                      </span>
                    ))}
                  </p>
                )}
              </div>
            ) : (
              <div className="finder__empty">
                <p className="muted">Choose where the glass will go and what matters most, and your suggestion appears here.</p>
              </div>
            )}
          </div>
        </div>
      </section>
    </>
  )
}
