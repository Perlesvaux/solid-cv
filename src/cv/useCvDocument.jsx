import { useMemo } from 'react'
import { createPortal } from 'react-dom'
import { buildAttachments, buildBlocks } from './blocks.jsx'
import { usePages } from './usePages.js'
import { PAPERS } from '../data/schema.js'
import { TEMPLATES } from './templates.js'

export const PX_PER_MM = 96 / 25.4
// Slightly short of the paper so rounding never spills a blank page.
const SAFETY_MM = 0.4

// Builds the finished pages once; the preview, the zoom view and the printer all reuse them.
export function useCvDocument(data, settings) {
  const paper = PAPERS[settings.paper]
  const { margin, columns } = TEMPLATES[settings.template]
  const size = { width: paper.width, height: paper.height - SAFETY_MM }
  const blocks = useMemo(() => buildBlocks(data, settings), [data, settings])
  const attachments = useMemo(() => buildAttachments(data, settings), [data, settings])
  const contentHeight = (size.height - margin * 2) * PX_PER_MM - 1
  const { measureRef, pages } = usePages(blocks, contentHeight, [data, settings])

  const style = { width: `${size.width}mm`, height: `${size.height}mm`, padding: `${margin}mm` }
  const className = `sheet cv cv-${settings.template}`

  const textSheets = pages
    .map((page) => page.filter(({ index }) => blocks[index]))
    .filter((page) => page.length)
    .map((page, n) => {
      const render = ({ index, zoom }) => (
        <div key={blocks[index].key} className="cv-block" style={zoom < 1 ? { zoom } : undefined}>
          {blocks[index].node}
        </div>
      )
      return (
        <div key={`p${n}`} className={className} style={style} lang={settings.lang}>
          {page.filter(({ index }) => !blocks[index].col).map(render)}
          {columns && (
            <div className="cv-cols">
              {Object.keys(columns).map((col) => (
                <div key={col} className={`cv-col cv-col-${col}`}>
                  {page.filter(({ index }) => blocks[index].col === col).map(render)}
                </div>
              ))}
            </div>
          )}
        </div>
      )
    })

  const imageSheets = attachments.map(({ key, image, caption, alt }) => (
    <div key={key} className={`${className} sheet-image`} style={style}>
      <figure>
        <img src={image} alt={alt} />
        {caption && <figcaption>{caption}</figcaption>}
      </figure>
    </div>
  ))

  let sheets = [...textSheets, ...imageSheets]
  if (!sheets.length) sheets = [<div key="empty" className={className} style={style} />]

  const measurer = createPortal(
    <div className="cv-measure" aria-hidden="true" inert="">
      <div ref={measureRef} className={`cv cv-${settings.template}`} style={{ width: `${size.width - margin * 2}mm` }} lang={settings.lang}>
        {blocks.map((block) => (
          <div key={block.key} className={`cv-block${block.col ? ` cv-measure-${block.col}` : ''}`}>{block.node}</div>
        ))}
      </div>
    </div>,
    document.body,
  )

  const printable = createPortal(
    <div id="print-root">
      <style>{`@page { size: ${paper.width}mm ${paper.height}mm; margin: 0; }`}</style>
      {sheets}
    </div>,
    document.body,
  )

  return { sheets, size, portals: <>{measurer}{printable}</> }
}
