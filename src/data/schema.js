// Single source of truth for what a CV contains.
// The editor, the JSON importer and the saved-CV library are all driven by it,
// so adding a field means adding one line here (plus its labels in i18n/ui.js).

export const PERSONAL_FIELDS = [
  { name: 'photo',   type: 'image', kind: 'photo' },
  { name: 'name',    type: 'text',  autoComplete: 'name' },
  { name: 'title',   type: 'text',  autoComplete: 'organization-title' },
  { name: 'email',   type: 'email', autoComplete: 'email' },
  { name: 'phone',   type: 'tel',   autoComplete: 'tel' },
  { name: 'profile', type: 'textarea', wide: true },
]

export const LIST_SECTIONS = [
  {
    key: 'links',
    layout: 'row',
    fields: [
      { name: 'site', type: 'text', suggestions: ['LinkedIn', 'GitHub', 'Behance', 'Instagram', 'Facebook', 'Dirección', 'Address'] },
      { name: 'url',  type: 'text', inputMode: 'url' },
    ],
    summary: ['site', 'url'],
  },
  {
    key: 'experience',
    fields: [
      { name: 'what',  type: 'text' },
      { name: 'where', type: 'text' },
      { name: 'when',  type: 'text' },
      { name: 'desc',  type: 'textarea', wide: true },
    ],
    summary: ['what', 'where'],
  },
  {
    key: 'skills',
    layout: 'row',
    fields: [
      { name: 'icon',  type: 'icon' },
      { name: 'skill', type: 'text' },
    ],
    summary: ['skill'],
  },
  {
    key: 'education',
    fields: [
      { name: 'institution', type: 'text' },
      { name: 'title',       type: 'text' },
      { name: 'url',         type: 'text', inputMode: 'url', wide: true },
      { name: 'image',       type: 'image', kind: 'scan', wide: true },
    ],
    summary: ['title', 'institution'],
  },
  {
    key: 'references',
    layout: 'row',
    fields: [
      { name: 'reference', type: 'text' },
      { name: 'contact',   type: 'text' },
    ],
    summary: ['reference', 'contact'],
  },
  {
    key: 'documents',
    fields: [
      { name: 'title', type: 'text' },
      { name: 'image', type: 'image', kind: 'scan', wide: true },
    ],
    summary: ['title'],
  },
]

export const SECTION_IDS = ['personal', ...LIST_SECTIONS.map((s) => s.key)]

export const DEFAULT_SETTINGS = {
  template: 'minimal',
  lang: 'es',
  paper: 'letter',
  showPhoto: true,
  showImages: true,
  eduCaptions: true,
  docCaptions: true,
}

export const PAPERS = {
  letter: { width: 215.9, height: 279.4 },
  a4:     { width: 210,   height: 297 },
}
