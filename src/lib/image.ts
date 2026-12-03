import { clampAspect } from './subject'

/** Maximum edge length kept after import — plenty for a 1024 px icon. */
const MAX_EDGE = 1600
const MAX_BYTES = 30 * 1024 * 1024

const SUPPORTED = /^image\/(png|jpeg|jpg|webp|gif|avif|svg\+xml|bmp)$/i

export type ImportedImage = { src: string; aspect: number; name: string }

export class ImageImportError extends Error {}

export function isImageFile(file: File): boolean {
  if (file.type) return file.type.startsWith('image/')
  return /\.(png|jpe?g|webp|gif|avif|svg|bmp)$/i.test(file.name)
}

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(new ImageImportError('That file could not be read.'))
    reader.readAsDataURL(file)
  })
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image()
    image.decoding = 'async'
    image.onload = () => resolve(image)
    image.onerror = () =>
      reject(
        new ImageImportError('Your browser could not decode that image. Try PNG, JPEG, WebP or SVG.'),
      )
    image.src = src
  })
}

function canvasToPng(canvas: HTMLCanvasElement): Promise<string> {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (!blob) {
        reject(new ImageImportError('The image could not be converted.'))
        return
      }
      const reader = new FileReader()
      reader.onload = () => resolve(String(reader.result))
      reader.onerror = () => reject(new ImageImportError('The image could not be converted.'))
      reader.readAsDataURL(blob)
    }, 'image/png')
  })
}

/**
 * Normalises any accepted image into a transparent-friendly PNG data URL.
 * SVGs are rasterised deliberately: vector uploads can carry scripts, and a
 * bitmap keeps preview and export byte-identical everywhere.
 */
export async function importImageFile(file: File): Promise<ImportedImage> {
  if (!isImageFile(file)) {
    throw new ImageImportError('That file is not an image. Try PNG, JPEG, WebP or SVG.')
  }
  if (file.size > MAX_BYTES) {
    throw new ImageImportError('That image is larger than 30 MB. Try a smaller file.')
  }
  if (file.size === 0) {
    throw new ImageImportError('That file is empty.')
  }
  if (file.type && !SUPPORTED.test(file.type) && !file.type.startsWith('image/')) {
    throw new ImageImportError('That image format is not supported.')
  }

  const dataUrl = await fileToDataUrl(file)
  const image = await loadImage(dataUrl)
  const width = image.naturalWidth || image.width
  const height = image.naturalHeight || image.height
  if (!width || !height) {
    throw new ImageImportError('That image has no readable dimensions.')
  }

  const needsResize = Math.max(width, height) > MAX_EDGE
  const needsFlatten = file.type === 'image/svg+xml'

  if (!needsResize && !needsFlatten && /^image\/(png|webp|gif|avif)$/i.test(file.type)) {
    return { src: dataUrl, aspect: clampAspect(width / height), name: baseName(file.name, 'Image') }
  }

  const scale = needsResize ? MAX_EDGE / Math.max(width, height) : 1
  const targetWidth = Math.max(1, Math.round(width * scale))
  const targetHeight = Math.max(1, Math.round(height * scale))
  const canvas = document.createElement('canvas')
  canvas.width = targetWidth
  canvas.height = targetHeight
  const context = canvas.getContext('2d')
  if (!context) throw new ImageImportError('Canvas is unavailable in this browser.')
  context.imageSmoothingQuality = 'high'
  context.drawImage(image, 0, 0, targetWidth, targetHeight)

  return {
    src: await canvasToPng(canvas),
    aspect: clampAspect(targetWidth / targetHeight),
    name: baseName(file.name, 'Image'),
  }
}

function baseName(name: string, fallback: string): string {
  const cleaned = name.replace(/\.[a-z0-9]+$/i, '').trim()
  return cleaned.length > 0 ? cleaned : fallback
}

/** Reads the first image out of a clipboard payload, if there is one. */
export function imageFromDataTransfer(data: DataTransfer | null): File | null {
  if (!data) return null
  if (data.files && data.files.length > 0) {
    for (const file of Array.from(data.files)) {
      if (isImageFile(file)) return file
    }
  }
  const items = data.items
  if (!items) return null
  for (const item of Array.from(items)) {
    if (item.kind !== 'file') continue
    const file = item.getAsFile()
    if (file && isImageFile(file)) return file
  }
  return null
}

/**
 * Removes a flat background by flooding inward from the border. Only pixels
 * connected to the edge are cleared, so white details inside the subject
 * survive. Returns null when there is nothing to remove.
 */
export async function removeFlatBackground(
  source: string,
): Promise<{ src: string; aspect: number } | null> {
  const image = await loadImage(source)
  const width = image.naturalWidth || image.width
  const height = image.naturalHeight || image.height
  const scale = Math.min(1, 1400 / Math.max(width, height))
  const w = Math.max(1, Math.round(width * scale))
  const h = Math.max(1, Math.round(height * scale))

  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const context = canvas.getContext('2d', { willReadFrequently: true })
  if (!context) return null
  context.drawImage(image, 0, 0, w, h)
  const imageData = context.getImageData(0, 0, w, h)
  const data = imageData.data

  // Seed from the opaque pixels along the border. An image that is already
  // transparent at its edge has no flat background to remove.
  let seedR = 0
  let seedG = 0
  let seedB = 0
  let borderPixels = 0
  let opaqueBorderPixels = 0
  const sampleBorder = (index: number) => {
    borderPixels += 1
    if (data[index * 4 + 3] < 200) return
    opaqueBorderPixels += 1
    seedR += data[index * 4]
    seedG += data[index * 4 + 1]
    seedB += data[index * 4 + 2]
  }
  for (let x = 0; x < w; x += 1) {
    sampleBorder(x)
    sampleBorder((h - 1) * w + x)
  }
  for (let y = 0; y < h; y += 1) {
    sampleBorder(y * w)
    sampleBorder(y * w + (w - 1))
  }
  if (opaqueBorderPixels < borderPixels * 0.5) return null
  seedR /= opaqueBorderPixels
  seedG /= opaqueBorderPixels
  seedB /= opaqueBorderPixels

  const tolerance = 46
  const soft = 26
  const visited = new Uint8Array(w * h)
  const queue = new Int32Array(w * h)
  let head = 0
  let tail = 0

  const push = (x: number, y: number) => {
    if (x < 0 || y < 0 || x >= w || y >= h) return
    const index = y * w + x
    if (visited[index]) return
    visited[index] = 1
    const offset = index * 4
    const dr = data[offset] - seedR
    const dg = data[offset + 1] - seedG
    const db = data[offset + 2] - seedB
    if (Math.sqrt(dr * dr + dg * dg + db * db) <= tolerance + soft) {
      queue[tail++] = index
    }
  }

  for (let x = 0; x < w; x += 1) {
    push(x, 0)
    push(x, h - 1)
  }
  for (let y = 0; y < h; y += 1) {
    push(0, y)
    push(w - 1, y)
  }

  let removed = 0
  while (head < tail) {
    const index = queue[head++]
    const offset = index * 4
    const dr = data[offset] - seedR
    const dg = data[offset + 1] - seedG
    const db = data[offset + 2] - seedB
    const distance = Math.sqrt(dr * dr + dg * dg + db * db)
    // Feather the cut so the subject keeps a soft, natural edge.
    const alpha = Math.max(0, Math.min(1, (distance - tolerance) / soft))
    if (alpha <= 0) {
      data[offset + 3] = 0
      removed += 1
    } else {
      data[offset + 3] = Math.round(data[offset + 3] * alpha)
    }
    const x = index % w
    const y = (index - x) / w
    push(x + 1, y)
    push(x - 1, y)
    push(x, y + 1)
    push(x, y - 1)
  }

  if (removed < w * h * 0.02) return null

  context.putImageData(imageData, 0, 0)
  const trimmed = trimTransparent(canvas)
  return { src: await canvasToPng(trimmed), aspect: clampAspect(trimmed.width / trimmed.height) }
}

function trimTransparent(canvas: HTMLCanvasElement): HTMLCanvasElement {
  const context = canvas.getContext('2d', { willReadFrequently: true })
  if (!context) return canvas
  const { width, height } = canvas
  const { data } = context.getImageData(0, 0, width, height)
  let minX = width
  let minY = height
  let maxX = -1
  let maxY = -1
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      if (data[(y * width + x) * 4 + 3] > 8) {
        if (x < minX) minX = x
        if (y < minY) minY = y
        if (x > maxX) maxX = x
        if (y > maxY) maxY = y
      }
    }
  }
  if (maxX < minX || maxY < minY) return canvas
  const padding = 2
  minX = Math.max(0, minX - padding)
  minY = Math.max(0, minY - padding)
  maxX = Math.min(width - 1, maxX + padding)
  maxY = Math.min(height - 1, maxY + padding)
  const next = document.createElement('canvas')
  next.width = maxX - minX + 1
  next.height = maxY - minY + 1
  const nextContext = next.getContext('2d')
  if (!nextContext) return canvas
  nextContext.drawImage(
    canvas,
    minX,
    minY,
    next.width,
    next.height,
    0,
    0,
    next.width,
    next.height,
  )
  return next
}
