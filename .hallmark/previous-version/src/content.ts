// All company copy lives here, taken from the two Spectrum reference sheets.
// Edit this file to change text on the site; components only lay it out.

export const company = {
  name: 'Spectrum Industries',
  unit: 'Spectrum Safety Glass',
  unitNote: 'a unit of Spectrum Group',
  promise: 'Complete glass & aluminium solutions for Northeast India',
  tagline: 'Quality you can see, safety you can trust.',
  sign: 'Shaping spaces. Securing lives.',
  phone: '+91 93650 31524',
  phoneHref: 'tel:+919365031524',
  emails: ['info@spectrumindustries.in', 'info@spectrumsafetyglass.com'],
  sites: ['www.spectrumindustries.in', 'www.spectrumsafetyglass.com'],
  base: 'Sonai, Assam',
  offices: ['Guwahati', 'Aizawl', 'Agartala', 'Imphal'],
}

export const nav = [
  { href: '#about', label: 'About' },
  { href: '#machinery', label: 'Machinery' },
  { href: '#products', label: 'Products' },
  { href: '#hospitality', label: 'Hospitality' },
  { href: '#presence', label: 'Presence' },
  { href: '#contact', label: 'Contact' },
]

export const about =
  'With two state-of-the-art manufacturing facilities and a strong distribution network, we are enabling modern architecture and safer spaces across the entire Northeast.'

export const facilities = [
  {
    place: 'Sonai',
    name: 'Sonai manufacturing facility',
    serves: ['Barak Valley', 'Mizoram', 'Tripura', 'Manipur'],
  },
  {
    place: 'Guwahati',
    name: 'Guwahati manufacturing facility',
    serves: ['Assam', 'Meghalaya', 'Nagaland', 'Arunachal Pradesh', 'Sikkim'],
  },
]

export const services = [
  'Faster delivery',
  'Regional inventory',
  'Technical assistance',
  'Project based manufacturing',
  'After sales support',
]

export const machines = [
  {
    name: 'Easttec tempering furnace',
    line: 'Precision tempering for strength & safety',
    points: ['High performance heating', 'Consistent quality', 'Energy efficient', 'Superior flatness'],
    image: '/images/m-tempering.webp',
  },
  {
    name: 'Yuanbo automatic double edger',
    line: '22 motors, high precision, superior finish',
    points: ['22 spindle motors', 'Servo control system', 'High speed processing', 'Perfect edge quality'],
    image: '/images/m-edger.webp',
  },
  {
    // Brand name on the reference sheet is unclear; confirm before launch.
    name: 'EVA lamination line',
    line: 'Reliable lamination for safety & design',
    points: ['Double layer technology', 'Uniform heating', 'Bubble free lamination', 'High optical clarity'],
    image: '/images/m-lamination.webp',
  },
]

export type Product = {
  id: string
  name: string
  line?: string
  text?: string
  points: string[]
  groups: { title: string; items: string[] }[]
  image: string
  alt: string
}

export const products: Product[] = [
  {
    id: 'toughened',
    name: 'Toughened glass',
    line: 'Strength you can trust',
    text: 'Our toughened glass is 4–5 times stronger than ordinary glass and designed to withstand high impact and thermal stress. Ideal for modern architectural applications.',
    points: ['4–5X stronger', 'Heat resistant', 'Impact resistant', 'Safety assured'],
    groups: [
      { title: 'Available options', items: ['Clear', 'Tinted', 'Reflective', 'Low-E'] },
      { title: 'Applications', items: ['Doors', 'Windows', 'Facades', 'Shopfronts', 'Partitions', 'Balustrades'] },
    ],
    image: '/images/toughened.webp',
    alt: 'A frameless toughened glass shopfront door at night',
  },
  {
    id: 'dgu',
    name: 'DGU (insulated glass units)',
    line: 'Comfort. Efficiency. Performance.',
    text: 'Double Glazing Units provide excellent thermal insulation, noise reduction and energy efficiency.',
    points: ['Thermal insulation', 'Sound insulation', 'Energy efficient', 'Condensation control'],
    groups: [
      { title: 'Types of DGU', items: ['Standard DGU', 'Low-E DGU', 'Acoustic DGU', 'Solar control DGU'] },
      { title: 'Applications', items: ['Hotels', 'Hospitals', 'Commercial buildings', 'Premium homes', 'Airports', 'Institutions'] },
    ],
    image: '/images/dgu.webp',
    alt: 'The corner of a double glazed unit showing two panes and the spacer bar',
  },
  {
    id: 'eva',
    name: 'EVA laminated safety glass',
    line: 'Safety that holds together',
    text: 'EVA laminated glass offers superior safety, security, sound control and UV protection. Even when broken, it holds together – protecting what matters.',
    points: ['High safety', 'UV protection', 'Sound control', 'Design versatility'],
    groups: [
      { title: 'Common thicknesses', items: ['6.38 mm', '8.38 mm', '10.38 mm', '12.38 mm', '16.38 mm'] },
      { title: 'Applications', items: ['Railings', 'Skylights', 'Canopies', 'Staircases', 'Security glazing', 'Decorative glass'] },
    ],
    image: '/images/eva.webp',
    alt: 'A stack of laminated glass sheets seen edge-on',
  },
  {
    id: 'pvb',
    name: 'PVB laminated glass',
    points: ['High safety', 'Security glass', 'Acoustic glass', 'Structural applications'],
    groups: [],
    image: '/images/pvb.webp',
    alt: 'A cracked laminated glass panel still holding together in its frame',
  },
  {
    id: 'facades',
    name: 'Architectural facades',
    points: ['Unitized facades', 'Stick systems', 'Spider glazing', 'Curtain wall systems'],
    groups: [],
    image: '/images/facades.webp',
    alt: 'Looking up a glass curtain wall facade at blue hour',
  },
  {
    id: 'shower',
    name: 'Shower enclosures',
    line: 'Elegance. Hygiene. Luxury.',
    text: 'Premium quality shower enclosures crafted with toughened safety glass and high quality SS/Brass hardware.',
    points: ['Frameless design', 'Leak proof', 'Corrosion resistant', 'Easy to clean', 'Custom sizes'],
    groups: [
      { title: 'Types', items: ['Pivot door', 'Hinged door', 'Sliding door', 'Corner enclosure', 'Walk-in shower'] },
    ],
    image: '/images/shower.webp',
    alt: 'A frameless glass shower enclosure in a dark stone bathroom',
  },
  {
    id: 'interior',
    name: 'Interior glass solutions',
    line: 'Beauty in every detail',
    points: [],
    groups: [
      { title: 'Glass wardrobes', items: ['Sliding', 'Hinged', 'Mirror', 'Frosted'] },
      { title: 'Walk-in closets', items: ['Aluminium framed', 'Bronze glass', 'Grey glass', 'Fluted glass'] },
      { title: 'Glass partitions & offices', items: ['Modern', 'Acoustic', 'Sleek'] },
      { title: 'Glass dressing rooms', items: ['Luxury', 'Premium', 'Custom'] },
    ],
    image: '/images/interior.webp',
    alt: 'A walk-in closet with bronze and fluted glass doors',
  },
  {
    id: 'railing',
    name: 'Railing systems',
    line: 'Safe elevation. Stylish view.',
    text: 'Sleek, strong and secure railing solutions for balconies, staircases, terraces and mezzanines.',
    points: ['High strength', 'Sleek design', 'Weather resistant', 'Easy maintenance'],
    groups: [
      { title: 'Types', items: ['Frameless glass railing', 'Semi-frameless railing', 'Stainless steel glass railing'] },
    ],
    image: '/images/railing.webp',
    alt: 'A frameless glass railing on a balcony above misty hills',
  },
  {
    id: 'decorative',
    name: 'Decorative glass',
    line: 'Design that inspires',
    text: 'Enhance your spaces with custom decorative glass solutions using advanced sandblasting and laser engraving technology.',
    points: ['Sandblasted designs', 'Frosted glass', 'Laser engraving', 'Custom artwork', 'Digital printing'],
    groups: [
      { title: 'Applications', items: ['Partitions', 'Doors', 'Wall panels', 'Hotel & office branding', 'Temples & religious places', 'Feature walls'] },
    ],
    image: '/images/decorative.webp',
    alt: 'A backlit glass partition with an engraved geometric pattern',
  },
  {
    id: 'alumate',
    name: 'Alumate by Spectrum',
    line: 'Aluminium systems built to perfection',
    text: 'High-performance aluminium doors, windows and facade systems designed for durability and elegance.',
    points: [],
    groups: [
      { title: 'Residential series', items: ['Sliding windows', 'Casement windows', 'French doors', 'Lift & slide doors'] },
      { title: 'Premium series', items: ['Slimline systems', 'Large opening systems', 'Corner sliding systems', 'Luxury villa systems'] },
      { title: 'Commercial series', items: ['Shopfronts', 'Curtain wall systems', 'Office partitions', 'Commercial doors'] },
    ],
    image: '/images/alumate.webp',
    alt: 'Slimline aluminium sliding doors opening a villa onto a terrace',
  },
]

export const hospitality = {
  title: 'Complete glass solutions for hotels & resorts',
  text: 'From exterior facades to elegant interiors – we provide end-to-end glass solutions tailored for the hospitality industry.',
  items: ['DGU windows', 'Shower enclosures', 'Mirrors', 'Glass partitions', 'Wardrobes', 'Railings', 'Aluminium systems'],
}

// Places glass goes, from the application lists on the reference sheets.
export const applications = [
  ['Facades', 'Shopfronts', 'Skylights', 'Canopies', 'Staircases', 'Balustrades', 'Partitions'],
  ['Hotels', 'Hospitals', 'Airports', 'Institutions', 'Premium homes', 'Commercial buildings'],
]

export const reasons = [
  { title: 'Premium quality', text: 'International standards' },
  { title: 'Wide product range', text: 'Complete glass & aluminium solutions' },
  { title: 'Custom solutions', text: 'Tailored to your project needs' },
  { title: 'Advanced machinery', text: 'Global technology' },
  { title: 'Skilled team', text: 'Expert craftsmanship' },
  { title: 'Strict quality control', text: 'Every step. Every time.' },
  { title: 'Sustainable practices', text: 'A better tomorrow' },
  { title: 'Trusted by leading architects & builders', text: 'Building the Northeast with innovation & integrity' },
]

// Real coordinates; the map projects them. factory = which facility serves the city.
export const cities: { name: string; lat: number; lon: number; factory?: 'Sonai' | 'Guwahati'; isFactory?: boolean }[] = [
  { name: 'Guwahati', lat: 26.14, lon: 91.74, isFactory: true },
  { name: 'Sonai', lat: 24.73, lon: 92.89, isFactory: true },
  { name: 'Shillong', lat: 25.58, lon: 91.89, factory: 'Guwahati' },
  { name: 'Itanagar', lat: 27.08, lon: 93.61, factory: 'Guwahati' },
  { name: 'Dibrugarh', lat: 27.47, lon: 94.91, factory: 'Guwahati' },
  { name: 'Imphal', lat: 24.82, lon: 93.94, factory: 'Sonai' },
  { name: 'Aizawl', lat: 23.73, lon: 92.72, factory: 'Sonai' },
  { name: 'Agartala', lat: 23.83, lon: 91.28, factory: 'Sonai' },
]

export const enquiryTopics = [...products.map((p) => p.name), 'Hospitality project', 'Something else']
