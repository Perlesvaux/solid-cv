import PropTypes from 'prop-types'
import UiIcon from './UiIcon.jsx'

export default function IconButton({ icon, label, className = '', ...props }) {
  return (
    <button type="button" className={`icon-btn ${className}`} aria-label={label} title={label} {...props}>
      <UiIcon name={icon} />
    </button>
  )
}

IconButton.propTypes = { icon: PropTypes.string.isRequired, label: PropTypes.string.isRequired, className: PropTypes.string }
