// Every word and number on the site comes from the JSON files in /content.
// Staff edit those files through the content system at /admin; components only lay them out.
// A missing fact stays empty and its row is left out of the page: never fill one in here.

import settingsJson from '../../content/settings.json'
import galleryJson from '../../content/gallery.json'
import downloadsJson from '../../content/downloads.json'
import certificationsJson from '../../content/certifications.json'
import clientsJson from '../../content/clients.json'
import faqJson from '../../content/faq.json'
import registerJson from '../../content/image-register.json'

export type Plant = {
  slug: 'sonai' | 'pathsala'
  name: string
  place: string
  address: string
  mapUrl: string
  serves: string[]
  note: string
  lat: number
  lon: number
}

export type Settings = {
  brand: string
  owner: string
  siteUrl: string
  phone: string
  whatsapp: string
  email: string
  replyTime: string
  gaId: string
  matrixName: string
  matrixLogo: string
  plants: Plant[]
  /** Corporate office and outlets (supplied 19 Dec 2026): footer, Contact and search-engine data */
  offices: { name: string; place: string; city: string; postalCode: string }[]
  /** "Where to meet" in the appointment form, in the owner's order and wording */
  meetingPlaces: string[]
  social: { label: string; url: string }[]
}

type Listed = { order?: number; hidden?: boolean }

export type Family = Listed & {
  slug: string
  name: string
  line: string
  intro: string
  image: string
  alt: string
  /** Set for a family that lives in its own section, such as aluminium. */
  href?: string
}

export type Layer = { label: string; kind: 'glass' | 'interlayer' | 'spacer' | 'gap' }

export type Product = Listed & {
  slug: string
  family: string
  name: string
  summary: string
  image: string
  alt: string
  about: string
  layers?: Layer[]
  facts: { thickness?: string; maxSize?: string; standard?: string; leadTime?: string }
  options: { tints?: string[]; coatings?: string[]; edges?: string[]; holes?: string[] }
  applications: string[]
  faqs: { q: string; a: string }[]
  sheet?: string
}

export type Application = Listed & {
  slug: string
  name: string
  image: string
  alt: string
  demand: string
  recommended: { product: string; buildup: string }[]
  safety: string[]
}

export type AluminiumSystem = Listed & {
  slug: string
  name: string
  summary: string
  image: string
  alt: string
  drawing: 'sliding' | 'casement' | 'door' | 'facade'
  /** Heading over openingTypes where "Opening types" doesn't fit; these systems also go into the quote form by name */
  typesTitle?: string
  openingTypes: { name: string; text: string }[]
  series: { name: string; items: string[] }[]
  glass: string[]
  finishes: string[]
  sizes?: string
}

export type Project = Listed & {
  slug: string
  name: string
  city: string
  year: string
  buildingType: string
  images: string[]
  alt: string
  products: string[]
  area: string
  story: string
}

export type GalleryItem = { image: string; alt: string; application: string; product?: string; credit?: string }
/** One row of the image register: where every picture on the site came from. */
export type RegisterItem = { file: string; subject: string; source: string; author: string; licence: string; url: string; generated: boolean; note: string }
export type Download = { title: string; file: string; kind: string }
export type Certification = { title: string; file?: string; note?: string }
export type ClientLogo = { name: string; image: string }
export type Post = Listed & { slug: string; title: string; date: string; summary: string; image?: string; alt?: string; body: string }
export type City = Listed & { slug: string; name: string; state: string; plant: Plant['slug']; lat: number; lon: number }

const list = <T extends Listed>(mods: Record<string, unknown>) =>
  (Object.values(mods) as T[]).filter((x) => !x.hidden).sort((a, b) => (a.order ?? 99) - (b.order ?? 99))

const glob = {
  families: import.meta.glob('../../content/families/*.json', { eager: true, import: 'default' }),
  products: import.meta.glob('../../content/products/*.json', { eager: true, import: 'default' }),
  applications: import.meta.glob('../../content/applications/*.json', { eager: true, import: 'default' }),
  aluminium: import.meta.glob('../../content/aluminium/*.json', { eager: true, import: 'default' }),
  projects: import.meta.glob('../../content/projects/*.json', { eager: true, import: 'default' }),
  posts: import.meta.glob('../../content/posts/*.json', { eager: true, import: 'default' }),
  cities: import.meta.glob('../../content/cities/*.json', { eager: true, import: 'default' }),
}

export const settings = settingsJson as Settings
export const families = list<Family>(glob.families)
export const products = list<Product>(glob.products).filter((p) => families.some((f) => f.slug === p.family))
export const applications = list<Application>(glob.applications)
export const aluminium = list<AluminiumSystem>(glob.aluminium)
export const projects = list<Project>(glob.projects)
export const posts = list<Post>(glob.posts).sort((a, b) => b.date.localeCompare(a.date))
export const cities = list<City>(glob.cities)
export const gallery = (galleryJson as { items: GalleryItem[] }).items
export const downloads = (downloadsJson as { items: Download[] }).items
export const certifications = (certificationsJson as { items: Certification[] }).items
export const clients = (clientsJson as { items: ClientLogo[] }).items
export const imageRegister = (registerJson as { items: RegisterItem[] }).items
export const faq = (faqJson as { items: { q: string; a: string }[] }).items

/** Glass families only; the aluminium family links out to its own section. */
export const glassFamilies = families.filter((f) => !f.href)

export const familyHref = (f: Family) => f.href ?? `/glass/${f.slug}`
export const productHref = (p: Product) => `/glass/${p.family}/${p.slug}`
export const findProduct = (slug: string) => products.find((p) => p.slug === slug)
export const findApplication = (slug: string) => applications.find((a) => a.slug === slug)
export const plantBySlug = (slug: string) => settings.plants.find((p) => p.slug === slug)

export const phoneHref = `tel:${settings.phone.replace(/[^\d+]/g, '')}`
/** WhatsApp opens with a message naming the page the visitor was on. */
export const whatsappHref = (pageName: string) =>
  `https://wa.me/${settings.whatsapp}?text=${encodeURIComponent(`Hello ${settings.brand}, I am enquiring from your website (${pageName}).`)}`
