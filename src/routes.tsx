import type { ReactNode } from 'react'
import { aluminium, applications, cities, families, glassFamilies, posts, products, projects, settings } from './lib/content'
import { AUDIENCES, MANUFACTURING } from './lib/sections'

function mod<T>(loader: () => Promise<T>) {
  let loaded: T | undefined
  let pending: Promise<void> | undefined
  return {
    isLoaded: () => loaded !== undefined,
    load: () => {
      if (loaded !== undefined) return Promise.resolve()
      return (pending ??= loader().then((m) => {
        loaded = m
      }))
    },
    get: () => loaded!,
  }
}

const homeMod = mod(() => import('./pages/home'))
const glassMod = mod(() => import('./pages/glass'))
const applicationsMod = mod(() => import('./pages/applications'))
const finderMod = mod(() => import('./pages/finder'))
const aluminiumMod = mod(() => import('./pages/aluminium'))
const projectsMod = mod(() => import('./pages/projects'))
const professionalsMod = mod(() => import('./pages/professionals'))
const manufacturingMod = mod(() => import('./pages/manufacturing'))
const companyMod = mod(() => import('./pages/company'))
const knowledgeMod = mod(() => import('./pages/knowledge'))
const legalMod = mod(() => import('./pages/legal'))
const cityMod = mod(() => import('./pages/city'))
const miscMod = mod(() => import('./pages/misc'))

export type Route = {
  title: string
  description: string
  render: () => ReactNode
  load: () => Promise<void>
  isLoaded: () => boolean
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
    title: `Safety glass for those who build the Northeast | ${brand}`,
    description: 'We make our own glass and our own aluminium profiles. So your doors, windows, facades and interiors come complete, from one company.',
    ...homeMod,
    render: () => {
      const { Home } = homeMod.get()
      return <Home />
    },
    clearHeader: true,
  },
  '/glass': {
    title: t('Glass products'),
    description: 'Toughened, insulating, laminated, decorative and processed glass, and glass systems, made in Assam for the Northeast.',
    ...glassMod,
    render: () => {
      const { GlassIndex } = glassMod.get()
      return <GlassIndex />
    },
  },
  '/applications': {
    title: t('Applications'),
    description: 'Which glass suits facades, windows and doors, shopfronts, railings, shower enclosures, partitions and canopies.',
    ...applicationsMod,
    render: () => {
      const { ApplicationsIndex } = applicationsMod.get()
      return <ApplicationsIndex />
    },
  },
  '/find-your-glass': {
    title: t('Find your glass'),
    description: 'Answer a few questions about your project and get a recommended glass, then ask for a quotation.',
    ...finderMod,
    render: () => {
      const { FindYourGlass } = finderMod.get()
      return <FindYourGlass />
    },
  },
  '/aluminium': {
    title: t(`${settings.matrixName} doors, windows and facades`),
    description: `${settings.matrixName}: sliding and casement windows, doors, partitions, curtain walling and shopfronts, glazed with Spectrum glass.`,
    ...aluminiumMod,
    render: () => {
      const { AluminiumIndex } = aluminiumMod.get()
      return <AluminiumIndex />
    },
  },
  '/projects': {
    title: t('Projects'),
    description: 'Glass and aluminium in use: facades, shopfronts, railings, showers and interiors, grouped by application.',
    ...projectsMod,
    render: () => {
      const { ProjectsPage } = projectsMod.get()
      return <ProjectsPage />
    },
  },
  '/professionals': {
    title: t('For professionals'),
    description: 'Specification downloads, samples and trade enquiries for architects, builders, dealers and fabricators.',
    ...professionalsMod,
    render: () => {
      const { ProfessionalsIndex } = professionalsMod.get()
      return <ProfessionalsIndex />
    },
  },
  '/manufacturing': {
    title: t('Manufacturing and quality'),
    description: 'Our two glass processing plants in Assam, the machinery in them, how the glass is made and how it is checked.',
    ...manufacturingMod,
    render: () => {
      const { ManufacturingIndex } = manufacturingMod.get()
      return <ManufacturingIndex />
    },
  },
  '/company': {
    title: t('About us'),
    description: `${brand} is a brand of ${settings.owner}, processing architectural glass at Sonai and Pathsala in Assam.`,
    ...companyMod,
    render: () => {
      const { AboutPage } = companyMod.get()
      return <AboutPage />
    },
  },
  '/company/careers': {
    title: t('Careers'),
    description: `Work with ${brand} at our plants in Sonai and Pathsala, Assam.`,
    ...companyMod,
    render: () => {
      const { CareersPage } = companyMod.get()
      return <CareersPage />
    },
  },
  '/contact': {
    title: t('Contact'),
    description: `Call, WhatsApp or write to ${brand}, or book a visit to our Sonai or Pathsala plant.`,
    ...companyMod,
    render: () => {
      const { ContactPage } = companyMod.get()
      return <ContactPage />
    },
  },
  '/knowledge': {
    title: t('Knowledge centre'),
    description: 'Plain-English guides to choosing and using architectural glass.',
    ...knowledgeMod,
    render: () => {
      const { KnowledgeIndex } = knowledgeMod.get()
      return <KnowledgeIndex />
    },
  },
  '/faq': {
    title: t('Questions and answers'),
    description: 'Answers to common questions about our glass, quotations, delivery and installation.',
    ...knowledgeMod,
    render: () => {
      const { FaqPage } = knowledgeMod.get()
      return <FaqPage />
    },
  },
  '/privacy': {
    title: t('Privacy policy'),
    description: `How ${brand} uses the details you send through this website.`,
    ...legalMod,
    render: () => {
      const { LegalPage } = legalMod.get()
      return <LegalPage kind="privacy" />
    },
  },
  '/terms': {
    title: t('Terms'),
    description: `Terms of use for the ${brand} website.`,
    ...legalMod,
    render: () => {
      const { LegalPage } = legalMod.get()
      return <LegalPage kind="terms" />
    },
  },
  '/image-credits': {
    title: t('Image credits'),
    description: 'Sources and licences of the photographs on this website.',
    ...legalMod,
    render: () => {
      const { ImageCredits } = legalMod.get()
      return <ImageCredits />
    },
  },
  '/quote': {
    title: t('Get a quote'),
    description: 'Send your sizes or drawing and we will price your glass, windows or facade.',
    ...miscMod,
    render: () => {
      const { QuotePage } = miscMod.get()
      return <QuotePage />
    },
  },
}

export function matchRoute(path: string): Route | null {
  if (fixed[path]) return fixed[path]
  const [a, b, c] = path.split('/').filter(Boolean)

  if (a === 'glass' && b) {
    const family = families.find((f) => f.slug === b && !f.href)
    if (!family) return null
    if (!c)
      return {
        // a product can share its family's name (Toughened glass); the two pages still need their own titles
        title: t(products.some((p) => p.name === family.name) ? `${family.name} range` : family.name),
        description: cut(family.intro),
        ...glassMod,
        render: () => {
          const { FamilyPage } = glassMod.get()
          return <FamilyPage family={family} />
        },
      }
    const product = products.find((p) => p.slug === c && p.family === b)
    if (product)
      return {
        title: t(product.name),
        description: cut(product.summary),
        ...glassMod,
        render: () => {
          const { ProductPage } = glassMod.get()
          return <ProductPage product={product} />
        },
      }
    return null
  }
  if (a === 'applications' && b && !c) {
    const app = applications.find((x) => x.slug === b)
    if (app)
      return {
        title: t(`Glass for ${app.name.toLowerCase()}`),
        description: cut(app.demand),
        ...applicationsMod,
        render: () => {
          const { ApplicationPage } = applicationsMod.get()
          return <ApplicationPage application={app} />
        },
      }
  }
  if (a === 'aluminium' && b && !c) {
    const sys = aluminium.find((x) => x.slug === b)
    if (sys)
      return {
        title: t(`${settings.matrixName} ${sys.name.toLowerCase()}`),
        description: cut(sys.summary),
        ...aluminiumMod,
        render: () => {
          const { AluminiumPage } = aluminiumMod.get()
          return <AluminiumPage system={sys} />
        },
      }
  }
  if (a === 'projects' && b && !c) {
    const p = projects.find((x) => x.slug === b)
    if (p)
      return {
        title: t(`${p.name}, ${p.city}`),
        description: cut(p.story),
        ...projectsMod,
        render: () => {
          const { ProjectPage } = projectsMod.get()
          return <ProjectPage project={p} />
        },
      }
  }
  if (a === 'professionals' && b && !c) {
    const aud = AUDIENCES.find((x) => x.slug === b)
    if (aud)
      return {
        title: t(aud.title),
        description: aud.description,
        ...professionalsMod,
        render: () => {
          const { ProfessionalPage } = professionalsMod.get()
          return <ProfessionalPage audience={aud} />
        },
      }
  }
  if (a === 'manufacturing' && b && !c) {
    const topic = MANUFACTURING.find((x) => x.slug === b)
    if (topic)
      return {
        title: t(topic.title),
        description: topic.description,
        ...manufacturingMod,
        render: () => {
          const { ManufacturingPage } = manufacturingMod.get()
          return <ManufacturingPage topic={topic} />
        },
      }
  }
  if (a === 'knowledge' && b && !c) {
    const post = posts.find((x) => x.slug === b)
    if (post)
      return {
        title: t(post.title),
        description: cut(post.summary),
        ...knowledgeMod,
        render: () => {
          const { PostPage } = knowledgeMod.get()
          return <PostPage post={post} />
        },
      }
  }
  if (a === 'locations' && b && !c) {
    const city = cities.find((x) => x.slug === b)
    if (city)
      return {
        title: t(`Toughened and safety glass in ${city.name}`),
        description: `Toughened, laminated and insulating glass, and aluminium windows and doors, supplied to ${city.name}, ${city.state}, from our plants in Assam.`,
        ...cityMod,
        render: () => {
          const { CityPage } = cityMod.get()
          return <CityPage city={city} />
        },
      }
  }
  return null
}

export const notFound: Route = {
  title: t('Page not found'),
  description: 'This page does not exist.',
  ...miscMod,
  render: () => {
    const { NotFound } = miscMod.get()
    return <NotFound />
  },
  status: 404,
}

export function preloadRoute(path: string): Promise<void> | undefined {
  const clean = path.replace(/\/+$/, '') || '/'
  const route = matchRoute(clean) ?? notFound
  return route.isLoaded() ? undefined : route.load()
}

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
