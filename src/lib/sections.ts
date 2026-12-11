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
