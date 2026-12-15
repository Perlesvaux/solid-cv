import { DEFAULT_SETTINGS, LIST_SECTIONS, PAPERS, PERSONAL_FIELDS } from './schema.js'
import { toIconKey } from '../icons.js'
import { TEMPLATES } from '../cv/templates.js'

let counter = 0
// `_id` only exists in memory/IndexedDB; it gives React stable keys while reordering.
export const newId = () => `${Date.now().toString(36)}-${(counter++).toString(36)}`

const text = (value) => (typeof value === 'string' || typeof value === 'number' ? String(value) : '')

export function blankItem(sectionKey) {
  const { fields } = LIST_SECTIONS.find((s) => s.key === sectionKey)
  return { _id: newId(), ...Object.fromEntries(fields.map((f) => [f.name, ''])) }
}

export function blankCv() {
  return {
    ...Object.fromEntries(PERSONAL_FIELDS.map((f) => [f.name, ''])),
    ...Object.fromEntries(LIST_SECTIONS.map((s) => [s.key, []])),
  }
}

// Accepts any JSON this app has ever produced: missing keys are filled in,
// wrong types are discarded and old skill icons are mapped to their names.
export function normalizeCv(input) {
  const cv = blankCv()
  for (const { name } of PERSONAL_FIELDS) cv[name] = text(input?.[name])
  for (const { key, fields } of LIST_SECTIONS) {
    const list = Array.isArray(input?.[key]) ? input[key] : []
    cv[key] = list
      .filter((item) => item && typeof item === 'object')
      .map((item) => ({
        _id: newId(),
        ...Object.fromEntries(fields.map((f) => [
          f.name,
          f.type === 'icon' ? toIconKey(text(item[f.name])) : text(item[f.name]),
        ])),
      }))
  }
  return cv
}

export const looksLikeCv = (json) =>
  Boolean(json) && typeof json === 'object' && !Array.isArray(json) &&
  [...PERSONAL_FIELDS.map((f) => f.name), ...LIST_SECTIONS.map((s) => s.key)].some((key) => key in json)

export function normalizeSettings(input) {
  const settings = { ...DEFAULT_SETTINGS }
  if (input?.template === 'compact') input = { ...input, template: 'modern' } // renamed
  for (const [key, fallback] of Object.entries(DEFAULT_SETTINGS)) {
    if (typeof input?.[key] === typeof fallback) settings[key] = input[key]
  }
  if (!TEMPLATES[settings.template]) settings.template = DEFAULT_SETTINGS.template
  if (!['es', 'en'].includes(settings.lang)) settings.lang = DEFAULT_SETTINGS.lang
  if (!PAPERS[settings.paper]) settings.paper = DEFAULT_SETTINGS.paper
  return settings
}

// The downloadable JSON keeps the original flat shape, plus a `settings` block.
export function toExport(data, settings) {
  const out = { ...data }
  for (const { key } of LIST_SECTIONS) {
    out[key] = data[key].map((item) => {
      const copy = { ...item }
      delete copy._id
      return copy
    })
  }
  return { ...out, settings }
}

export const hasContent = (item) =>
  Object.entries(item).some(([key, value]) => key !== '_id' && key !== 'icon' && value.trim())

export const isBlank = (data) =>
  PERSONAL_FIELDS.every((f) => !data[f.name]) &&
  LIST_SECTIONS.every((s) => data[s.key].every((item) => !hasContent(item)))

export function cvReducer(state, action) {
  const { type, key, id, name, value } = action
  switch (type) {
    case 'set':
      return { ...state, [key]: value }
    case 'add':
      return { ...state, [key]: [...state[key], action.item] }
    case 'update':
      return { ...state, [key]: state[key].map((item) => (item._id === id ? { ...item, [name]: value } : item)) }
    case 'remove':
      return { ...state, [key]: state[key].filter((item) => item._id !== id) }
    case 'restore': { // undo for 'remove' and 'clear'
      const list = [...state[key]]
      for (const { item, index } of action.entries) list.splice(index, 0, item)
      return { ...state, [key]: list }
    }
    case 'clear':
      return { ...state, [key]: [] }
    case 'move': {
      const list = [...state[key]]
      const from = list.findIndex((item) => item._id === id)
      const to = from + action.step
      if (from < 0 || to < 0 || to >= list.length) return state
      ;[list[from], list[to]] = [list[to], list[from]]
      return { ...state, [key]: list }
    }
    case 'replace':
      return action.data
    default:
      throw new Error(`Unknown action: ${type}`)
  }
}
