import { useLayoutEffect, useRef, useState } from 'react'

// Greedy pagination of measured items ({ index, height, keepNext }) into pages.
// `keepNext` glues a heading to what follows it; the first page may be shorter (a header sits above).
export function paginate(items, pageHeight, firstPageHeight = pageHeight) {
  const groups = []
  let group = []
  items.forEach((item, n) => {
    group.push(item)
    if (!item.keepNext || n === items.length - 1) {
      groups.push(group)
      group = []
    }
  })

  const pages = [[]]
  let used = 0
  for (const members of groups) {
    const total = members.reduce((sum, item) => sum + item.height, 0)
    // A group taller than a whole page cannot be kept together.
    const units = total > pageHeight ? members.map((item) => [item]) : [members]
    for (const unit of units) {
      const height = unit.reduce((sum, item) => sum + item.height, 0)
      const room = pages.length === 1 ? firstPageHeight : pageHeight
      // On a short first page, something that would only fit on a whole page starts the next one.
      const wontFitHere = used > 0 || (room < pageHeight && height <= pageHeight)
      if (used + height > room && wontFitHere) {
        pages.push([])
        used = 0
      }
      for (const item of unit) {
        // A single block taller than the page is shrunk to fit rather than cut off.
        pages.at(-1).push({ index: item.index, zoom: item.height > pageHeight ? pageHeight / item.height : 1 })
      }
      used += Math.min(height, pageHeight)
    }
  }
  return pages
}

// Pages of blocks. Blocks with a `col` are paginated per column, under the full-width ones.
export function paginateBlocks(blocks, heights, pageHeight) {
  const items = blocks.map((block, index) => ({ index, height: heights[index], keepNext: block.keepNext, col: block.col }))
  if (!items.some((item) => item.col)) return paginate(items, pageHeight)

  const wide = items.filter((item) => !item.col)
  const wideHeight = wide.reduce((sum, item) => sum + item.height, 0)
  const columns = [...new Set(items.map((item) => item.col).filter(Boolean))]
    .map((col) => paginate(items.filter((item) => item.col === col), pageHeight, pageHeight - wideHeight))
  const count = Math.max(...columns.map((pages) => pages.length))

  return Array.from({ length: count }, (_, n) => [
    ...(n === 0 ? wide.map((item) => ({ index: item.index, zoom: 1 })) : []),
    ...columns.flatMap((pages) => pages[n] ?? []),
  ])
}

export function usePages(blocks, pageHeight, deps) {
  const measureRef = useRef(null)
  const [pages, setPages] = useState([[]])
  // A template's font is only downloaded when it is first used, so pages are measured again
  // every time a font finishes loading.
  const [fontsLoaded, setFontsLoaded] = useState(0)

  useLayoutEffect(() => {
    const fonts = document.fonts
    if (!fonts) return
    const bump = () => setFontsLoaded((n) => n + 1)
    fonts.ready.then(bump)
    fonts.addEventListener('loadingdone', bump)
    return () => fonts.removeEventListener('loadingdone', bump)
  }, [])

  useLayoutEffect(() => {
    if (!measureRef.current) return
    const heights = [...measureRef.current.children].map((el) => el.getBoundingClientRect().height)
    setPages(paginateBlocks(blocks, heights, pageHeight))
    // `blocks` is rebuilt on every render; `deps` lists what it is built from.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, pageHeight, fontsLoaded])

  return { measureRef, pages }
}
