import PropTypes from 'prop-types'
import { useState } from 'react'
import Field from './Field.jsx'
import IconButton from './IconButton.jsx'
import UiIcon from './UiIcon.jsx'
import { LIST_SECTIONS, PERSONAL_FIELDS } from '../data/schema.js'
import { blankItem } from '../data/cv.js'

function PersonalSection({ data, dispatch, t, lang }) {
  return (
    <section className="panel" id="section-personal">
      <header className="panel-head"><h2>{t.sections.personal}</h2></header>
      <div className="fields">
        {PERSONAL_FIELDS.map((field) => (
          <Field
            key={field.name}
            field={field}
            label={t.fields[field.name]}
            placeholder={t.placeholders[field.name]}
            value={data[field.name]}
            onChange={(value) => dispatch({ type: 'set', key: field.name, value })}
            lang={lang}
            t={t}
          />
        ))}
      </div>
    </section>
  )
}

// One component for every repeatable section; the schema says what goes inside.
function ListSection({ section, items, dispatch, notify, t, lang }) {
  const { key, fields, layout, summary } = section
  const [open, setOpen] = useState(() => new Set())
  const [focusId, setFocusId] = useState(null)

  const toggle = (id) => setOpen((current) => {
    const next = new Set(current)
    if (!next.delete(id)) next.add(id)
    return next
  })

  const add = () => {
    const item = blankItem(key)
    dispatch({ type: 'add', key, item })
    setOpen((current) => new Set(current).add(item._id))
    setFocusId(item._id)
  }

  const remove = (item, index) => {
    dispatch({ type: 'remove', key, id: item._id })
    notify(t.removed, () => dispatch({ type: 'restore', key, entries: [{ item, index }] }))
  }

  const clear = () => {
    const entries = items.map((item, index) => ({ item, index }))
    dispatch({ type: 'clear', key })
    notify(t.cleared, () => dispatch({ type: 'restore', key, entries }))
  }

  const renderFields = (item) => fields.map((field, i) => (
    <Field
      key={field.name}
      field={field}
      label={t.fields[key][field.name]}
      placeholder={t.placeholders[key][field.name]}
      value={item[field.name]}
      onChange={(value) => dispatch({ type: 'update', key, id: item._id, name: field.name, value })}
      autoFocus={item._id === focusId && i === fields.findIndex((f) => f.type !== 'icon')}
      onKeyDown={layout === 'row' ? (e) => { if (e.key === 'Enter' && !e.nativeEvent.isComposing) add() } : undefined}
      lang={lang}
      t={t}
    />
  ))

  const actions = (item, index) => (
    <div className="item-actions">
      <IconButton icon="up" label={t.moveUp} disabled={index === 0} onClick={() => dispatch({ type: 'move', key, id: item._id, step: -1 })} />
      <IconButton icon="down" label={t.moveDown} disabled={index === items.length - 1} onClick={() => dispatch({ type: 'move', key, id: item._id, step: 1 })} />
      <IconButton icon="trash" label={t.remove} className="danger" onClick={() => remove(item, index)} />
    </div>
  )

  return (
    <section className="panel" id={`section-${key}`}>
      <header className="panel-head">
        <h2>{t.sections[key]}</h2>
        {items.length > 1 && <button type="button" className="btn btn-quiet btn-small" onClick={clear}>{t.clearAll}</button>}
      </header>
      {t.hints[key] && <p className="hint">{t.hints[key]}</p>}

      {items.length > 0 && (
        <ol className="items">
          {items.map((item, index) => layout === 'row' ? (
            <li key={item._id} className={`item item-row item-${key}`}>
              {renderFields(item)}
              {actions(item, index)}
            </li>
          ) : (
            <li key={item._id} className="item item-card">
              <div className="item-head">
                <button type="button" className="item-title" aria-expanded={open.has(item._id)} onClick={() => toggle(item._id)}>
                  <UiIcon name={open.has(item._id) ? 'up' : 'down'} />
                  <span>{summary.map((name) => item[name]).filter(Boolean).join(' · ') || t.emptyItem}</span>
                </button>
                {actions(item, index)}
              </div>
              {open.has(item._id) && <div className="fields">{renderFields(item)}</div>}
            </li>
          ))}
        </ol>
      )}

      <button type="button" className="btn btn-add" onClick={add}><UiIcon name="plus" />{t.add[key]}</button>
    </section>
  )
}

export default function Editor({ data, dispatch, notify, t, lang }) {
  return (
    <>
      <PersonalSection data={data} dispatch={dispatch} t={t} lang={lang} />
      {LIST_SECTIONS.map((section) => (
        <ListSection key={section.key} section={section} items={data[section.key]} dispatch={dispatch} notify={notify} t={t} lang={lang} />
      ))}
    </>
  )
}

const shared = { dispatch: PropTypes.func.isRequired, t: PropTypes.object.isRequired, lang: PropTypes.string.isRequired }
PersonalSection.propTypes = { ...shared, data: PropTypes.object.isRequired }
ListSection.propTypes = { ...shared, section: PropTypes.object.isRequired, items: PropTypes.array.isRequired, notify: PropTypes.func.isRequired }
Editor.propTypes = { ...shared, data: PropTypes.object.isRequired, notify: PropTypes.func.isRequired }
