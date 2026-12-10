import PropTypes from 'prop-types'
import { useLayoutEffect, useRef, useState } from 'react'
import { PX_PER_MM } from '../cv/useCvDocument.jsx'

// The very same pages that get printed, scaled down to fit.
export default function Preview({ sheets, size, maxScale }) {
  const ref = useRef(null)
  const [width, setWidth] = useState(0)
  const pageWidth = size.width * PX_PER_MM
  const pageHeight = size.height * PX_PER_MM
  const scale = Math.min(maxScale, width / pageWidth)

  useLayoutEffect(() => {
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width))
    observer.observe(ref.current)
    return () => observer.disconnect()
  }, [])

  return (
    <div className="preview" ref={ref}>
      {width > 0 && sheets.map((sheet) => (
        <div key={sheet.key} className="preview-page" style={{ width: pageWidth * scale, height: pageHeight * scale }}>
          <div style={{ transform: `scale(${scale})`, transformOrigin: 'top left' }}>{sheet}</div>
        </div>
      ))}
    </div>
  )
}

Preview.propTypes = { sheets: PropTypes.array.isRequired, size: PropTypes.object.isRequired, maxScale: PropTypes.number.isRequired }
