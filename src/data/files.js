const MAX_SIDE = { photo: 800, scan: 2000 }

const readAs = (file, method) => new Promise((resolve, reject) => {
  const reader = new FileReader()
  reader.onload = () => resolve(reader.result)
  reader.onerror = () => reject(reader.error)
  reader[method](file)
})

// Shrinks camera-sized pictures so saved CVs, JSON files and PDFs stay light.
export async function imageToDataURL(file, kind = 'scan') {
  const original = await readAs(file, 'readAsDataURL')
  const image = new Image()
  image.src = original
  await image.decode() // rejects for formats the browser cannot show (e.g. HEIC on Chrome)

  const scale = Math.min(1, MAX_SIDE[kind] / Math.max(image.naturalWidth, image.naturalHeight))
  if (scale === 1 && file.size < 400_000) return original

  const canvas = document.createElement('canvas')
  canvas.width = Math.round(image.naturalWidth * scale)
  canvas.height = Math.round(image.naturalHeight * scale)
  const context = canvas.getContext('2d')
  context.fillStyle = '#fff' // JPEG has no transparency
  context.fillRect(0, 0, canvas.width, canvas.height)
  context.drawImage(image, 0, 0, canvas.width, canvas.height)
  const compressed = canvas.toDataURL('image/jpeg', 0.86)
  return compressed.length < original.length ? compressed : original
}

export const readJSON = async (file) => JSON.parse(await readAs(file, 'readAsText'))

const safeFileName = (name) => name.replace(/[\\/:*?"<>|]+/g, ' ').trim()

export const cvFileName = (name, fallback) => `CV - ${safeFileName(name || '') || fallback}`

export function downloadJSON(content, fileName) {
  const url = URL.createObjectURL(new Blob([JSON.stringify(content, null, 2)], { type: 'application/json' }))
  const link = document.createElement('a')
  link.href = url
  link.download = `${fileName}.json`
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

// Links typed by users or read from a JSON file: only web, mail and phone schemes.
export function safeHref(url) {
  const value = url.trim()
  if (!value) return undefined
  if (/^(https?:|mailto:|tel:)/i.test(value)) return value
  if (/^[a-z][a-z0-9+.-]*:/i.test(value)) return undefined
  if (/^[^\s/]+\.[a-z]{2,}(\/|$|\?|#)/i.test(value)) return `https://${value}`
  return undefined
}

export const safeImage = (src) => (/^(data:image\/|https?:|blob:|\/)/i.test(src) ? src : '')
