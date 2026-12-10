import PropTypes from 'prop-types'
import { useState } from 'react'
import UiIcon from './UiIcon.jsx'
import { imageToDataURL, safeImage } from '../data/files.js'

export default function ImageInput({ label, value, kind, onChange, t }) {
  const [failed, setFailed] = useState(false)

  const pick = async (event) => {
    const input = event.target
    const file = input.files[0]
    input.value = '' // so the same file can be chosen again
    if (!file) return
    try {
      onChange(await imageToDataURL(file, kind))
      setFailed(false)
    } catch {
      setFailed(true)
    }
  }

  return (
    <div className={`image-input image-input-${kind}`}>
      <span className="field-label">{label}</span>
      <div className="image-row">
        <div className="thumb">
          {safeImage(value) ? <img src={value} alt="" /> : <UiIcon name="image" />}
        </div>
        <div className="image-actions">
          <label className="btn">
            {value ? t.changeImage : t.chooseImage}
            <input type="file" accept="image/*" className="visually-hidden" onChange={pick} aria-label={label} />
          </label>
          {value && <button type="button" className="btn btn-quiet" onClick={() => onChange('')}>{t.removeImage}</button>}
        </div>
      </div>
      {failed && <p className="field-error" role="alert">{t.imageError}</p>}
    </div>
  )
}

ImageInput.propTypes = {
  label: PropTypes.string.isRequired,
  value: PropTypes.string.isRequired,
  kind: PropTypes.oneOf(['photo', 'scan']).isRequired,
  onChange: PropTypes.func.isRequired,
  t: PropTypes.object.isRequired,
}
