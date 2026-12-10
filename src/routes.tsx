import type { ReactNode } from 'react'
import { aluminium, applications, cities, families, glassFamilies, posts, products, projects, settings } from './lib/content'
import { Home } from './pages/home'
import { FamilyPage, GlassIndex, ProductPage } from './pages/glass'
import { ApplicationPage, ApplicationsIndex } from './pages/applications'
import { FindYourGlass } from './pages/finder'
import { AluminiumIndex, AluminiumPage } from './pages/aluminium'
import { ProjectPage, ProjectsPage } from './pages/projects'
import { AUDIENCES, ProfessionalPage, ProfessionalsIndex } from './pages/professionals'
import { MANUFACTURING, ManufacturingIndex, ManufacturingPage } from './pages/manufacturing'
import { AboutPage, CareersPage, ContactPage } from './pages/company'
import { FaqPage, KnowledgeIndex, PostPage } from './pages/knowledge'
import { ImageCredits, LegalPage } from './pages/legal'
import { CityPage } from './pages/city'
import { NotFound, QuotePage } from './pages/misc'

export type Route = {
  title: string
  description: string
  render: () => ReactNode
  /** The header sits clear over a full-bleed hero until the page scrolls. */
  clearHeader?: boolean
  status?: number
}

const brand = settings.brand
const t = (page: string) => `${page} | ${brand}`
const cut = (s: string) => (s.length > 158 ? s.slice(0, 155).replace(/\s+\S*$/, '') + '...' : s)

/** Fixed pages. Collections (products, projects, posts...) are matched below. */
const fixed: Record<string, Route> = {
  '/': {
    title: `${brand} | Toughened, laminated and insulating glass for Northeast India`,
    description: 'Processed architectural glass from two plants in Assam, with aluminium doors, windows and facades from the same group. Ask for a quotation.',
    render: () => <Home />,
    clearHeader: true,
  },
  '/glass': { title: t('Glass products'), description: 'Toughened, insulating, laminated, decorative and processed glass, and glass systems, made in Assam for the Northeast.', render: () => <GlassIndex /> },
  '/applications': { title: t('Applications'), description: 'Which glass suits facades, windows and doors, shopfronts, railings, shower enclosures, partitions and canopies.', render: () => <ApplicationsIndex /> },
  '/find-your-glass': { title: t('Find your glass'), description: 'Answer a few questions about your project and get a recommended glass, then ask for a quotation.', render: () => <FindYourGlass /> },
  '/aluminium': { title: t(`${settings.matrixName} doors, windows and facades`), description: `${settings.matrixName}: sliding and casement windows, doors, partitions, curtain walling and shopfronts, glazed with Spectrum glass.`, render: () => <AluminiumIndex /> },
  '/projects': { title: t('Projects'), description: 'Glass and aluminium in use: facades, shopfronts, railings, showers and interiors, grouped by application.', render: () => <ProjectsPage /> },
  '/professionals': { title: t('For professionals'), description: 'Specification downloads, samples and trade enquiries for architects, builders, dealers and fabricators.', render: () => <ProfessionalsIndex /> },
  '/manufacturing': { title: t('Manufacturing and quality'), description: 'Our two glass processing plants in Assam, the machinery in them, how the glass is made and how it is checked.', render: () => <ManufacturingIndex /> },
  '/company': { title: t('About us'), description: `${brand} is a brand of ${settings.owner}, processing architectural glass at Sonai and Pathsala in Assam.`, render: () => <AboutPage /> },
  '/company/careers': { title: t('Careers'), description: `Work with ${brand} at our plants in Sonai and Pathsala, Assam.`, render: () => <CareersPage /> },
  '/contact': { title: t('Contact'), description: `Call, WhatsApp or write to ${brand}, or book a visit to our Sonai or Pathsala plant.`, render: () => <ContactPage /> },
  '/knowledge': { title: t('Knowledge centre'), description: 'Plain-English guides to choosing and using architectural glass.', render: () => <KnowledgeIndex /> },
  '/faq': { title: t('Questions and answers'), description: 'Answers to common questions about our glass, quotations, delivery and installation.', render: () => <FaqPage /> },
  '/privacy': { title: t('Privacy policy'), description: `How ${brand} uses the details you send through this website.`, render: () => <LegalPage kind="privacy" /> },
  '/terms': { title: t('Terms'), description: `Terms of use for the ${brand} website.`, render: () => <LegalPage kind="terms" /> },
  '/image-credits': { title: t('Image credits'), description: 'Sources and licences of the photographs on this website.', render: () => <ImageCredits /> },
  '/quote': { title: t('Get a quote'), description: 'Send your sizes or drawing and we will price your glass, windows or facade.', render: () => <QuotePage /> },
}

export function matchRoute(path: string): Route | null {
  if (fixed[path]) return fixed[path]
  const [a, b, c] = path.split('/').filter(Boolean)

  if (a === 'glass' && b) {
    const family = families.find((f) => f.slug === b && !f.href)
    if (!family) return null
    if (!c) return { title: t(family.name), description: cut(family.intro), render: () => <FamilyPage family={family} /> }
    const product = products.find((p) => p.slug === c && p.family === b)
    if (product) return { title: t(product.name), description: cut(product.summary), render: () => <ProductPage product={product} /> }
    return null
  }
  if (a === 'applications' && b && !c) {
    const app = applications.find((x) => x.slug === b)
    if (app) return { title: t(`Glass for ${app.name.toLowerCase()}`), description: cut(app.demand), render: () => <ApplicationPage application={app} /> }
  }
  if (a === 'aluminium' && b && !c) {
    const sys = aluminium.find((x) => x.slug === b)
    if (sys) return { title: t(`${settings.matrixName} ${sys.name.toLowerCase()}`), description: cut(sys.summary), render: () => <AluminiumPage system={sys} /> }
  }
  if (a === 'projects' && b && !c) {
    const p = projects.find((x) => x.slug === b)
    if (p) return { title: t(`${p.name}, ${p.city}`), description: cut(p.story), render: () => <ProjectPage project={p} /> }
  }
  if (a === 'professionals' && b && !c) {
    const aud = AUDIENCES.find((x) => x.slug === b)
    if (aud) return { title: t(aud.title), description: aud.description, render: () => <ProfessionalPage audience={aud} /> }
  }
  if (a === 'manufacturing' && b && !c) {
    const topic = MANUFACTURING.find((x) => x.slug === b)
    if (topic) return { title: t(topic.title), description: topic.description, render: () => <ManufacturingPage topic={topic} /> }
  }
  if (a === 'knowledge' && b && !c) {
    const post = posts.find((x) => x.slug === b)
    if (post) return { title: t(post.title), description: cut(post.summary), render: () => <PostPage post={post} /> }
  }
  if (a === 'locations' && b && !c) {
    const city = cities.find((x) => x.slug === b)
    if (city)
      return {
        title: t(`Toughened and safety glass in ${city.name}`),
        description: `Toughened, laminated and insulating glass, and aluminium windows and doors, supplied to ${city.name}, ${city.state}, from our plants in Assam.`,
        render: () => <CityPage city={city} />,
      }
  }
  return null
}

export const notFound: Route = { title: t('Page not found'), description: 'This page does not exist.', render: () => <NotFound />, status: 404 }

/** Every path to prerender at build time. */
export function allPaths(): string[] {
  return [
    ...Object.keys(fixed),
    ...glassFamilies.map((f) => `/glass/${f.slug}`),
    ...products.map((p) => `/glass/${p.family}/${p.slug}`),
    ...applications.map((x) => `/applications/${x.slug}`),
    ...aluminium.map((x) => `/aluminium/${x.slug}`),
    ...projects.map((x) => `/projects/${x.slug}`),
    ...AUDIENCES.map((x) => `/professionals/${x.slug}`),
    ...MANUFACTURING.map((x) => `/manufacturing/${x.slug}`),
    ...posts.map((x) => `/knowledge/${x.slug}`),
    ...cities.map((x) => `/locations/${x.slug}`),
  ]
}
