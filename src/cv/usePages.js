import { useLayoutEffect, useRef, useState } from 'react'

// Greedy pagination of measured blocks. `keepNext` glues a heading to what follows it.
export function paginate(blocks, heights, pageHeight) {
  const groups = []
  let group = []
  blocks.forEach((block, i) => {
    group.push(i)
    if (!block.keepNext || i === blocks.length - 1) {
      groups.push(group)
      group = []
    }
  })

  const pages = [[]]
  let used = 0
  for (const indexes of groups) {
    const total = indexes.reduce((sum, i) => sum + heights[i], 0)
    // A group taller than a whole page cannot be kept together.
    const units = total > pageHeight ? indexes.map((i) => [i]) : [indexes]
    for (const unit of units) {
      const height = unit.reduce((sum, i) => sum + heights[i], 0)
      if (used > 0 && used + height > pageHeight) {
        pages.push([])
        used = 0
      }
      for (const i of unit) {
        // A single block taller than the page is shrunk to fit rather than cut off.
        pages.at(-1).push({ index: i, zoom: heights[i] > pageHeight ? pageHeight / heights[i] : 1 })
      }
      used += Math.min(height, pageHeight)
    }
  }
  return pages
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
    setPages(paginate(blocks, heights, pageHeight))
    // `blocks` is rebuilt on every render; `deps` lists what it is built from.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, pageHeight, fontsLoaded])

  return { measureRef, pages }
}
