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
// Entries that share an institution are listed together, in order of first appearance.
const groupByInstitution = (entries) => Map.groupBy
  ? Map.groupBy(entries, (e) => e.institution)
  : entries.reduce((map, e) => map.set(e.institution, [...(map.get(e.institution) ?? []), e]), new Map())
const chunk = (list, size) => Array.from({ length: Math.ceil(list.length / size) }, (_, i) => list.slice(i * size, i * size + size))

// Every way of showing contact details starts from the same list.
function contactItems({ data, words }) {
  const items = []
  if (data.phone) items.push({ key: 'phone', icon: 'phone', label: words.phone, text: data.phone, href: `tel:${data.phone}` })
  if (data.email) items.push({ key: 'email', icon: 'email', label: words.email, text: data.email, href: `mailto:${data.email}` })
  for (const { _id, site, url } of filled(data.links)) {
    items.push({ key: _id, icon: linkIconName(site), label: site, text: url, href: url })
  }
  return items
}

// "https://www.site.com/" reads better as "site.com"; the link itself keeps the full address.
const shortUrl = (text) => text.replace(/^https?:\/\/(www\.)?/i, '').replace(/\/$/, '')

function header(context) {
  const { data, settings, template } = context
  const photo = settings.showPhoto && safeImage(data.photo)
  const items = template.contact === 'rows' ? [] : contactItems(context)
  if (!photo && !data.name && !data.title && !items.length) return []

  let contact = null
  if (template.contact === 'line') {
    contact = (
      <p className="cv-contact-line">
        {items.map((item, i) => (
          <span key={item.key}>
            {i > 0 && <span className="sep"> | </span>}
            <Link url={item.href}>{shortUrl(item.text)}</Link>
          </span>
        ))}
      </p>
    )
  } else if (items.length) {
    // Plain spaces between the items keep them separate words when a robot reads the PDF.
    contact = (
      <p className="cv-contact-items">
        {items.map((item) => (
          <span key={item.key} className="cv-contact-item">
            <Svg name={item.icon} />
            <Link url={item.href}>{shortUrl(item.text)}</Link>
          </span>
        )).flatMap((node, i) => (i ? [' ', node] : [node]))}
      </p>
    )
  }

  return [{
    key: 'header',
    node: (
      <header className={`cv-header cv-header-${template.header}${photo ? ' has-photo' : ''}`}>
        {photo && <img className="cv-photo" src={photo} alt="" />}
        <div className="cv-identity">
          <h1>{data.name}</h1>
          {data.title && <p className="cv-role">{data.title}</p>}
        </div>
        {contact}
      </header>
    ),
  }]
}

// A label/value line (the Minimal template's "Contact" section).
const contactRow = (key, icon, label, value) => ({
  key,
  node: <p className="cv-row cv-icon-line"><Svg name={icon} /><span>{label}: {value}</span></p>,
})

const SECTIONS = {
  contact(context) {
    return contactItems(context).map(({ key, icon, label, text, href }) =>
      contactRow(key, icon, label, <Link url={href}>{text}</Link>))
  },

  summary({ data }) {
    return data.profile.split(/\n\s*\n|\n/).filter((p) => p.trim()).map((paragraph, i) => ({
      key: `summary-${i}`,
      node: <p className="cv-paragraph">{paragraph}</p>,
    }))
  },

  skills({ data, template }) {
    const skills = data.skills.filter((s) => s.skill.trim())
    if (!skills.length) return []
    if (template.skills === 'inline') {
      return [{ key: 'skills', node: <p className="cv-skills-inline">{skills.map((s) => s.skill.trim()).join(', ')}</p> }]
    }
    if (template.skills === 'lines') {
      return skills.map(({ _id, skill }) => ({ key: _id, node: <p className="cv-skill-line">{skill}</p> }))
    }
    if (template.skills === 'chips') {
      return [{
        key: 'skills',
        node: (
          <p className="cv-chips">
            {skills.map(({ _id, icon, skill }) => <span key={_id} className="cv-chip"><Svg name={icon} />{skill}</span>)
              .flatMap((node, i) => (i ? [' ', node] : [node]))}
          </p>
        ),
      }]
    }
    return skills.map(({ _id, icon, skill }) => ({
      key: _id,
      node: <p className="cv-skill cv-icon-line"><Svg name={icon} /><span>{skill}</span></p>,
    }))
  },

  experience({ data, template }) {
    const split = template.experience === 'split'
    return filled(data.experience).flatMap(({ _id, what, where, when, desc }) => {
      const duties = lines(desc)
      let head
      if (split) {
        // title on the left, dates on the right; the reading order stays title, company, dates
        head = (
          <div className="cv-job-head">
            <span className="cv-job-title">
              {what && <strong>{what}</strong>}
              {what && where && <span className="sep">{template.sep}</span>}
              {where && <span className="cv-company">{where}</span>}
            </span>
            {when && <span className="cv-when">{when}</span>}
          </div>
        )
      } else {
        const parts = [what && <strong key="what">{what}</strong>, where && <i key="where">{where}</i>, when && <span key="when">{when}</span>]
        head = <p className="cv-job-head">{parts.filter(Boolean).flatMap((part, i) => (i ? [template.sep, part] : [part]))}</p>
      }
      return [
        { key: _id, keepNext: duties.length > 0, node: head },
        ...duties.map((duty, i) => {
          const last = i === duties.length - 1
          return { key: `${_id}-${i}`, node: <p className={`cv-bullet${last ? ' last' : ''}${last && !split ? ' cv-row' : ''}`}>{duty}</p> }
        }),
      ]
    })
  },

  education({ data, template }) {
    const entries = filled(data.education).filter((e) => e.institution || e.title)
    const groups = [...groupByInstitution(entries)]

    if (template.education === 'grouped') {
      // "Institution: degree, degree."
      return groups.map(([institution, items]) => ({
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
    }

    // "degree, degree · Institution" (one line per institution) or one line per entry.
    const lines = template.education === 'lines' ? entries.map((e) => [e.institution, [e]]) : groups
    return lines.map(([institution, items]) => {
      const titled = items.filter((item) => item.title)
      return {
        key: items[0]._id,
        node: (
          <p className="cv-edu">
            {titled.length > 0 && (
              <strong>
                {titled.map(({ _id, title, url }, i) => (
                  <span key={_id}><Link url={url}>{title}</Link>{i < titled.length - 1 && ', '}</span>
                ))}
              </strong>
            )}
            {titled.length > 0 && institution && <span className="sep">{template.sep}</span>}
            {institution && <span className="cv-institution">{institution}</span>}
          </p>
        ),
      }
    })
  },

  references({ data, template }) {
    return chunk(filled(data.references), template.refsPerRow).map((row) => ({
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

  const section = (id, col) => {
    const body = SECTIONS[id](context)
    if (!body.length) return []
    return [{ key: `h-${id}`, keepNext: true, node: <h2>{words[id]}</h2> }, ...body].map((block) => ({ ...block, col }))
  }

  // Blocks without a column (the header) span the page; the others are dealt into columns.
  const { columns } = template
  const body = columns
    ? Object.entries(columns).flatMap(([col, ids]) => ids.flatMap((id) => section(id, col)))
    : template.sections.flatMap((id) => section(id))
  return [...header(context), ...body]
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
