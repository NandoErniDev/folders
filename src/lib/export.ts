import { ICNS_TYPES, buildIcns, describeIcns, type IcnsPart } from './icns'

/**
 * The preview and every export share this one pipeline: the live SVG scene is
 * serialised, rasterised, and only then encoded. Nothing is redrawn by hand.
 */

export function serializeSvg(svg: SVGSVGElement, size: number): string {
  const clone = svg.cloneNode(true) as SVGSVGElement
  clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg')
  clone.setAttribute('width', String(size))
  clone.setAttribute('height', String(size))
  clone.removeAttribute('class')
  clone.removeAttribute('style')
  clone.removeAttribute('aria-label')
  clone.removeAttribute('role')
  clone.removeAttribute('tabindex')
  const markup = new XMLSerializer().serializeToString(clone)
  return `<?xml version="1.0" encoding="UTF-8" standalone="no"?>\n${markup}`
}

type LoadedSvg = { image: HTMLImageElement; dispose: () => void }

function loadSvg(markup: string): Promise<LoadedSvg> {
  return new Promise((resolve, reject) => {
    const blob = new Blob([markup], { type: 'image/svg+xml;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const image = new Image()
    image.decoding = 'async'
    image.onload = () =>
      resolve({
        image,
        dispose: () => URL.revokeObjectURL(url),
      })
    image.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error('The icon could not be rendered.'))
    }
    image.src = url
  })
}

function rasterize(image: HTMLImageElement, size: number): HTMLCanvasElement {
  let source: CanvasImageSource = image
  let current = 1024

  // Progressive halving keeps small ICNS sizes crisp instead of mushy.
  while (current > size * 2) {
    const next = Math.max(size, Math.floor(current / 2))
    const step = document.createElement('canvas')
    step.width = next
    step.height = next
    const context = step.getContext('2d')
    if (!context) throw new Error('Canvas is unavailable in this browser.')
    context.imageSmoothingEnabled = true
    context.imageSmoothingQuality = 'high'
    context.drawImage(source, 0, 0, next, next)
    source = step
    current = next
  }

  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const context = canvas.getContext('2d')
  if (!context) throw new Error('Canvas is unavailable in this browser.')
  context.clearRect(0, 0, size, size)
  context.imageSmoothingEnabled = true
  context.imageSmoothingQuality = 'high'
  context.drawImage(source, 0, 0, size, size)
  return canvas
}

function canvasToPng(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob)
      else reject(new Error('The PNG could not be encoded.'))
    }, 'image/png')
  })
}

async function canvasToArrayBuffer(canvas: HTMLCanvasElement): Promise<ArrayBuffer> {
  const blob = await canvasToPng(canvas)
  return blob.arrayBuffer()
}

/** Renders the live scene to a square PNG with an untouched alpha channel. */
export async function renderPng(svg: SVGSVGElement, size = 1024): Promise<Blob> {
  const markup = serializeSvg(svg, size)
  const { image, dispose } = await loadSvg(markup)
  try {
    const canvas = rasterize(image, size)
    return await canvasToPng(canvas)
  } finally {
    dispose()
  }
}

/** Builds a genuine .icns containing every macOS icon size. */
export async function renderIcns(svg: SVGSVGElement): Promise<Blob> {
  const markup = serializeSvg(svg, 1024)
  const { image, dispose } = await loadSvg(markup)
  try {
    const parts: IcnsPart[] = []
    for (const [type, size] of ICNS_TYPES) {
      const canvas = rasterize(image, size)
      parts.push({ type, png: await canvasToArrayBuffer(canvas) })
    }
    const bytes = buildIcns(parts)
    // Fail loudly here rather than hand Finder a malformed container.
    describeIcns(bytes)
    return new Blob([bytes], { type: 'image/icns' })
  } finally {
    dispose()
  }
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = filename
  anchor.rel = 'noopener'
  document.body.appendChild(anchor)
  anchor.click()
  anchor.remove()
  setTimeout(() => URL.revokeObjectURL(url), 4000)
}

export function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(new Error('The icon could not be prepared for dragging.'))
    reader.readAsDataURL(blob)
  })
}

/**
 * Puts the rendered PNG on the clipboard so it can be pasted into Get Info.
 * Takes a promise of the PNG on purpose: callers must invoke this inside the
 * click gesture and hand the raster work over as a promise, because WebKit
 * rejects a clipboard write that happens after an await.
 */
export async function copyPngToClipboard(png: Blob | Promise<Blob>): Promise<void> {
  if (typeof ClipboardItem === 'undefined' || !navigator.clipboard?.write) {
    throw new Error('This browser cannot copy images. Download the PNG instead.')
  }
  await navigator.clipboard.write([new ClipboardItem({ 'image/png': png })])
}

/** Builds the drag payload Finder needs to accept an icon. */
export function buildDragPayload(event: DragEvent, blob: Blob, dataUrl: string) {
  const transfer = event.dataTransfer
  if (!transfer) return
  const file = new File([blob], 'FolderIcon.png', { type: 'image/png' })
  transfer.effectAllowed = 'copy'
  transfer.setData('DownloadURL', `image/png:FolderIcon.png:${dataUrl}`)
  try {
    transfer.items.add(file)
  } catch {
    /* Some browsers refuse items during dragstart; DownloadURL still applies. */
  }
}
