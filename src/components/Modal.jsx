import PropTypes from 'prop-types'
import { useEffect, useId, useRef } from 'react'
import IconButton from './IconButton.jsx'

// Native <dialog>: focus trapping, Escape and stacking come for free.
export default function Modal({ title, onClose, closeLabel, className = '', children }) {
  const ref = useRef(null)
  const titleId = useId()

  useEffect(() => {
    const dialog = ref.current
    dialog.showModal()
    return () => dialog.close()
  }, [])

  return (
    <dialog
      ref={ref}
      className={`modal ${className}`}
      aria-labelledby={titleId}
      onCancel={(e) => { e.preventDefault(); onClose() }}
      onClick={(e) => e.target === ref.current && onClose()}
    >
      <div className="modal-body">
        <header className="modal-head">
          <h2 id={titleId}>{title}</h2>
          <IconButton icon="close" label={closeLabel} onClick={onClose} />
        </header>
        {children}
      </div>
    </dialog>
  )
}

Modal.propTypes = {
  title: PropTypes.string.isRequired,
  onClose: PropTypes.func.isRequired,
  closeLabel: PropTypes.string.isRequired,
  className: PropTypes.string,
  children: PropTypes.node,
}
