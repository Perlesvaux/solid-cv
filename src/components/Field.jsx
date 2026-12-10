import PropTypes from 'prop-types'
import { useId } from 'react'
import ImageInput from './ImageInput.jsx'
import IconPicker from './IconPicker.jsx'

// Renders any field described in data/schema.js.
export default function Field({ field, label, placeholder, value, onChange, lang, t, ...inputProps }) {
  const id = useId()

  if (field.type === 'image') return <div className="field wide"><ImageInput label={label} value={value} kind={field.kind} onChange={onChange} t={t} /></div>
  if (field.type === 'icon') return <div className="field field-icon"><IconPicker value={value} onChange={onChange} lang={lang} t={t} /></div>

  const Control = field.type === 'textarea' ? 'textarea' : 'input'
  const listId = field.suggestions ? `${id}-list` : undefined

  return (
    <div className={`field field-${field.name}${field.wide ? ' wide' : ''}`}>
      <label className="field-label" htmlFor={id}>{label}</label>
      <Control
        id={id}
        name={field.name}
        type={Control === 'input' ? field.type : undefined}
        rows={Control === 'textarea' ? 4 : undefined}
        inputMode={field.inputMode}
        autoComplete={field.autoComplete ?? 'off'}
        list={listId}
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        {...inputProps}
      />
      {listId && <datalist id={listId}>{field.suggestions.map((s) => <option key={s} value={s} />)}</datalist>}
    </div>
  )
}

Field.propTypes = {
  field: PropTypes.object.isRequired,
  label: PropTypes.string.isRequired,
  placeholder: PropTypes.string,
  value: PropTypes.string.isRequired,
  onChange: PropTypes.func.isRequired,
  lang: PropTypes.string.isRequired,
  t: PropTypes.object.isRequired,
}
