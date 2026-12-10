/* Turns CV data into a flat list of "blocks": the smallest pieces that may not be split
   between two pages. The paginator measures them and deals them onto sheets. */
import Svg from './Svg.jsx'
import Link from './Link.jsx'
import { TEMPLATES } from './templates.js'
import { CV_TEXT } from '../i18n/cv.js'
import { linkIconName } from '../icons.js'
import { hasContent } from '../data/cv.js'
import { safeImage } from '../data/files.js'

const filled = (list) => list.filter(hasContent)
const lines = (value) => value.split('\n').map((line) => line.replace(/^\s*[•·*-]\s*/, '').trim()).filter(Boolean)
const chunk = (list, size) => Array.from({ length: Math.ceil(list.length / size) }, (_, i) => list.slice(i * size, i * size + size))

function header({ data, settings, template }) {
  const photo = settings.showPhoto && safeImage(data.photo)
  const about = template.header === 'summary' && data.profile.trim()
  if (!photo && !data.name && !data.title && !about) return []
  return [{
    key: 'header',
    node: (
      <header className={`cv-header cv-header-${template.header}${photo ? ' has-photo' : ''}${about ? ' has-about' : ''}`}>
        {photo && <img className="cv-photo" src={photo} alt="" />}
        <div className="cv-identity">
          <h1>{data.name}</h1>
          {data.title && <p className="cv-role">{data.title}</p>}
        </div>
        {about && <p className="cv-about">{data.profile}</p>}
      </header>
    ),
  }]
}

// A label/value line, shared by contact details and links.
const contactRow = (template, key, icon, label, value) => ({
  key,
  node: template.rows === 'inline'
    ? <p className="cv-row cv-icon-line"><Svg name={icon} /><span>{label}: {value}</span></p>
    : <div className="cv-row cv-columns"><p className="cv-icon-line"><Svg name={icon} /><span>{label}</span></p><p>{value}</p></div>,
})

const SECTIONS = {
  contact({ data, template, words }) {
    const rows = []
    if (data.phone) rows.push(contactRow(template, 'phone', 'phone', words.phone, <Link url={`tel:${data.phone}`}>{data.phone}</Link>))
    if (data.email) rows.push(contactRow(template, 'email', 'email', words.email, <Link url={`mailto:${data.email}`}>{data.email}</Link>))
    for (const { _id, site, url } of filled(data.links)) {
      rows.push(contactRow(template, _id, linkIconName(site), site, <Link url={url}>{url}</Link>))
    }
    return rows
  },

  summary({ data }) {
    return data.profile.split(/\n\s*\n|\n/).filter((p) => p.trim()).map((paragraph, i) => ({
      key: `summary-${i}`,
      node: <p className="cv-paragraph">{paragraph}</p>,
    }))
  },

  skills({ data }) {
    return data.skills.filter((s) => s.skill.trim()).map(({ _id, icon, skill }) => ({
      key: _id,
      node: <p className="cv-skill cv-icon-line"><Svg name={icon} /><span>{skill}</span></p>,
    }))
  },

  experience({ data, template }) {
    return filled(data.experience).flatMap(({ _id, what, where, when, desc }) => {
      const duties = lines(desc)
      if (template.rows === 'columns') {
        return [{
          key: _id,
          node: (
            <div className="cv-row cv-columns cv-job">
              <div><p>{when}</p><p><strong>{where}</strong></p><p><i>{what}</i></p></div>
              <div>{duties.map((duty, i) => <p key={i}>{duty}</p>)}</div>
            </div>
          ),
        }]
      }
      const head = [what && <strong key="what">{what}</strong>, where && <i key="where">{where}</i>, when && <span key="when">{when}</span>]
        .filter(Boolean)
        .flatMap((part, i) => (i ? [' | ', part] : [part]))
      return [
        { key: _id, keepNext: duties.length > 0, node: <p className="cv-job-head">{head}</p> },
        ...duties.map((duty, i) => ({
          key: `${_id}-${i}`,
          node: <p className={`cv-bullet${i === duties.length - 1 ? ' cv-row' : ''}`}>{duty}</p>,
        })),
      ]
    })
  },

  education({ data, template }) {
    const entries = filled(data.education).filter((e) => e.institution || e.title)
    if (template.rows === 'columns') {
      return entries.map(({ _id, institution, title, url }) => ({
        key: _id,
        node: <div className="cv-row cv-columns"><p>{institution}</p><p><Link url={url}>{title}</Link></p></div>,
      }))
    }
    // One line per institution, listing everything obtained there.
    const grouped = Map.groupBy
      ? Map.groupBy(entries, (e) => e.institution)
      : entries.reduce((map, e) => map.set(e.institution, [...(map.get(e.institution) ?? []), e]), new Map())
    return [...grouped].map(([institution, items]) => ({
      key: items[0]._id,
      node: (
        <p className="cv-row">
          {institution && `${institution}: `}
          {items.map(({ _id, title, url }, i) => (
            <span key={_id}><Link url={url}>{title}</Link>{i === items.length - 1 ? '.' : ', '}</span>
          ))}
        </p>
      ),
    }))
  },

  references({ data }) {
    return chunk(filled(data.references), 3).map((row) => ({
      key: row[0]._id,
      node: (
        <div className="cv-references">
          {row.map(({ _id, reference, contact }) => (
            <p key={_id}><strong>{reference}</strong><br />{contact}</p>
          ))}
        </div>
      ),
    }))
  },
}

export function buildBlocks(data, settings) {
  const template = TEMPLATES[settings.template]
  const words = CV_TEXT[settings.lang]
  const context = { data, settings, template, words }

  return [
    ...header(context),
    ...template.sections.flatMap((id) => {
      const body = SECTIONS[id](context)
      if (!body.length) return []
      return [{ key: `h-${id}`, keepNext: true, node: <h2>{words[id]}</h2> }, ...body]
    }),
  ]
}

// Scanned certificates and documents: one page each.
export function buildAttachments(data, settings) {
  if (!settings.showImages) return []
  const education = data.education.map(({ _id, institution, title, url, image }) => ({
    key: _id,
    image: safeImage(image),
    caption: settings.eduCaptions && (title || institution)
      ? <Link url={url}>{[title, institution].filter(Boolean).join(' @ ')}</Link>
      : null,
    alt: title || institution,
  }))
  const documents = data.documents.map(({ _id, title, image }) => ({
    key: _id,
    image: safeImage(image),
    caption: settings.docCaptions && title ? <span>{title}</span> : null,
    alt: title,
  }))
  return [...education, ...documents].filter((a) => a.image)
}
