import PropTypes from 'prop-types'
import { useEffect, useRef, useState } from 'react'
import Svg from '../cv/Svg.jsx'
import UiIcon from './UiIcon.jsx'
import { SKILL_ICONS } from '../icons.js'

export default function IconPicker({ value, onChange, lang, t }) {
  const [open, setOpen] = useState(false)
  const root = useRef(null)

  useEffect(() => {
    if (!open) return
    const outside = (e) => !root.current.contains(e.target) && setOpen(false)
    const escape = (e) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('pointerdown', outside)
    document.addEventListener('keydown', escape)
    return () => {
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('keydown', escape)
    }
  }, [open])

  const choose = (name) => {
    onChange(name)
    setOpen(false)
  }

  return (
    <div className="icon-picker" ref={root}>
      <button type="button" className="icon-trigger" aria-expanded={open} aria-label={t.chooseIcon} title={t.chooseIcon} onClick={() => setOpen(!open)}>
        {value ? <Svg name={value} /> : <UiIcon name="plus" />}
      </button>
      {open && (
        <div className="icon-menu">
          {Object.entries(SKILL_ICONS).map(([name, [es, en]]) => {
            const label = lang === 'es' ? es : en
            return (
              <button type="button" key={name} aria-label={label} title={label} aria-pressed={name === value} onClick={() => choose(name)}>
                <Svg name={name} />
              </button>
            )
          })}
          <button type="button" className="icon-none" onClick={() => choose('')}>{t.noIcon}</button>
        </div>
      )}
    </div>
  )
}

IconPicker.propTypes = {
  value: PropTypes.string.isRequired,
  onChange: PropTypes.func.isRequired,
  lang: PropTypes.string.isRequired,
  t: PropTypes.object.isRequired,
}
