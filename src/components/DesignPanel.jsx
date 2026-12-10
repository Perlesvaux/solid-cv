import PropTypes from 'prop-types'
import { useState } from 'react'
import UiIcon from './UiIcon.jsx'
import { TEMPLATES } from '../cv/templates.js'
import { PAPERS } from '../data/schema.js'

function Segmented({ label, value, options, onChange }) {
  return (
    <fieldset className="segmented">
      <legend className="field-label">{label}</legend>
      <div>
        {options.map(([id, text]) => (
          <button type="button" key={id} aria-pressed={value === id} onClick={() => onChange(id)}>{text}</button>
        ))}
      </div>
    </fieldset>
  )
}

function Switch({ label, checked, disabled, onChange }) {
  return (
    <label className="switch">
      <span>{label}</span>
      <input type="checkbox" role="switch" checked={checked} disabled={disabled} onChange={(e) => onChange(e.target.checked)} />
    </label>
  )
}

export default function DesignPanel({ settings, setSettings, t }) {
  const [open, setOpen] = useState(false)
  const set = (key) => (value) => setSettings((current) => ({ ...current, [key]: value }))
  const toggle = (key, label, disabled) => <Switch label={label} checked={settings[key]} disabled={disabled} onChange={set(key)} />

  return (
    <div className="design">
      <div className="template-picker" role="group" aria-label={t.template}>
        <span className="field-label">{t.template}</span>
        {Object.keys(TEMPLATES).map((id) => (
          <button type="button" key={id} aria-pressed={settings.template === id} onClick={() => set('template')(id)}>
            <span className={`mini mini-${id}`} aria-hidden="true"><i /><i /><i /><i /></span>
            <strong>{t.templates[id][0]}</strong>
            <small>{t.templates[id][1]}</small>
          </button>
        ))}
      </div>

      <Segmented label={t.cvLanguage} value={settings.lang} onChange={set('lang')} options={[['es', 'Español'], ['en', 'English']]} />

      <button type="button" className="btn btn-quiet options-toggle" aria-expanded={open} onClick={() => setOpen(!open)}>
        <UiIcon name={open ? 'up' : 'down'} />{t.options}
      </button>
      <div className={`options${open ? ' open' : ''}`}>
        {toggle('showPhoto', t.showPhoto)}
        {toggle('showImages', t.showImages)}
        {toggle('eduCaptions', t.eduCaptions, !settings.showImages)}
        {toggle('docCaptions', t.docCaptions, !settings.showImages)}
        <Segmented label={t.paper} value={settings.paper} onChange={set('paper')} options={Object.keys(PAPERS).map((id) => [id, t[id]])} />
      </div>
    </div>
  )
}

Segmented.propTypes = { label: PropTypes.string.isRequired, value: PropTypes.string.isRequired, options: PropTypes.array.isRequired, onChange: PropTypes.func.isRequired }
Switch.propTypes = { label: PropTypes.string.isRequired, checked: PropTypes.bool.isRequired, disabled: PropTypes.bool, onChange: PropTypes.func.isRequired }
DesignPanel.propTypes = { settings: PropTypes.object.isRequired, setSettings: PropTypes.func.isRequired, t: PropTypes.object.isRequired }
