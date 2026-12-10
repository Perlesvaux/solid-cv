import PropTypes from 'prop-types'
import { useState } from 'react'
import Modal from './Modal.jsx'

// A yes/no question, or (when `input` is given) a request for a name.
export default function Prompt({ title, body, input, confirmLabel, danger, onConfirm, onClose, t }) {
  const [value, setValue] = useState(input ?? '')
  const asksName = input !== undefined

  const submit = (event) => {
    event.preventDefault()
    if (asksName && !value.trim()) return
    onClose()
    onConfirm(value.trim())
  }

  return (
    <Modal title={title} onClose={onClose} closeLabel={t.close}>
      <form onSubmit={submit}>
        {body && <p>{body}</p>}
        {asksName && (
          <label className="field">
            <span className="field-label">{t.cvName}</span>
            <input autoFocus maxLength={80} value={value} placeholder={t.namePlaceholder} onChange={(e) => setValue(e.target.value)} />
          </label>
        )}
        <div className="modal-actions">
          <button type="button" className="btn btn-quiet" onClick={onClose}>{t.cancel}</button>
          <button type="submit" className={`btn ${danger ? 'btn-danger' : 'btn-primary'}`} disabled={asksName && !value.trim()}>{confirmLabel}</button>
        </div>
      </form>
    </Modal>
  )
}

Prompt.propTypes = {
  title: PropTypes.string.isRequired,
  body: PropTypes.string,
  input: PropTypes.string,
  confirmLabel: PropTypes.string.isRequired,
  danger: PropTypes.bool,
  onConfirm: PropTypes.func.isRequired,
  onClose: PropTypes.func.isRequired,
  t: PropTypes.object.isRequired,
}
