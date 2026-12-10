// Skill and link icons. A CV stores the icon *name* ("code", "bank"…).
const raw = import.meta.glob('./assets/*.svg', { query: '?raw', import: 'default', eager: true })

const SVG = Object.fromEntries(
  Object.entries(raw).map(([path, svg]) => [path.slice('./assets/'.length, -'.svg'.length), svg]),
)

export const SKILL_ICONS = {
  briefcase: ['Maletín', 'Briefcase'],
  office: ['Oficina', 'Office'],
  headset: ['Atención al cliente', 'Customer service'],
  language: ['Idiomas', 'Languages'],
  book: ['Libro', 'Book'],
  bank: ['Banca / academia', 'Banking / academia'],
  balance: ['Derecho', 'Law'],
  gavel: ['Justicia', 'Justice'],
  insurance: ['Seguros', 'Insurance'],
  health: ['Salud', 'Health'],
  chef: ['Cocina', 'Chef'],
  food: ['Alimentos', 'Food'],
  cafe: ['Café', 'Coffee'],
  truck: ['Logística', 'Logistics'],
  enginer: ['Ingeniería', 'Engineering'],
  gears: ['Engranajes', 'Gears'],
  code: ['Código', 'Code'],
  terminal: ['Terminal', 'Terminal'],
  database: ['Base de datos', 'Database'],
  server: ['Servidor', 'Server'],
  cloud: ['Nube', 'Cloud'],
  branch: ['Ramas / Git', 'Branching / Git'],
  window: ['Interfaces', 'Interfaces'],
  menu: ['Lista', 'List'],
  paperclip: ['Archivo', 'Files'],
}

// SVG markup of a bundled icon, recoloured to follow the surrounding text.
export const iconMarkup = (name) =>
  SVG[name]?.replace(/fill="(?!none)[^"]*"/g, 'fill="currentColor"')

const LINK_ICONS = {
  chromewebstore: 'chrome', github: 'github', pinterest: 'pinterest', behance: 'behance',
  instagram: 'instagram', linkedin: 'linkedin', twitter: 'twitter', threads: 'threads',
  facebook: 'facebook', address: 'location', 'dirección': 'location', direccion: 'location',
}

export const linkIconName = (site) => LINK_ICONS[site.toLowerCase().replaceAll(' ', '')] ?? 'share'

const shapes = (svg) => [...svg.matchAll(/\sd=(["'])(.*?)\1/g)].map((m) => m[2]).join('|')
const BY_SHAPE = new Map(Object.keys(SKILL_ICONS).map((name) => [shapes(SVG[name] ?? ''), name]))

// Older JSON files stored the bundled asset URL (a data: URI or /assets/name-hash.svg).
export function toIconKey(value) {
  if (!value || SKILL_ICONS[value]) return value
  if (value.startsWith('data:image/svg+xml')) {
    try {
      const comma = value.indexOf(',')
      const body = value.slice(comma + 1)
      const svg = value.slice(0, comma).includes('base64') ? atob(body) : decodeURIComponent(body)
      return BY_SHAPE.get(shapes(svg)) ?? value
    } catch {
      return value
    }
  }
  const file = value.split('/').pop().split('?')[0].replace(/\.svg$/, '')
  const name = Object.keys(SKILL_ICONS).find((key) => file === key || file.startsWith(`${key}-`))
  // The old picker's "nothing selected" arrow.
  if (!name && /^down(-|$)/.test(file)) return ''
  return name ?? value
}
