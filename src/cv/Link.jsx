import PropTypes from 'prop-types'
import { safeHref } from '../data/files.js'

// A link when the address is usable, plain bold text otherwise.
export default function Link({ url, children }) {
  const href = safeHref(url)
  return href ? <a href={href} target="_blank">{children}</a> : <span className="strong">{children}</span>
}

Link.propTypes = { url: PropTypes.string.isRequired, children: PropTypes.node }
