import PropTypes from 'prop-types'
import { iconMarkup } from '../icons.js'
import { safeImage } from '../data/files.js'

// Bundled icons are inlined; anything unknown coming from a JSON file is only ever an <img>.
export default function Svg({ name, className = '' }) {
  if (!name) return null
  const markup = iconMarkup(name)
  if (markup) return <span className={`icon ${className}`} aria-hidden="true" dangerouslySetInnerHTML={{ __html: markup }} />
  return safeImage(name) ? <img className={`icon ${className}`} src={name} alt="" /> : null
}

Svg.propTypes = { name: PropTypes.string, className: PropTypes.string }
