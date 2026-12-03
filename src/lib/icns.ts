/**
 * ICNS writer.
 *
 * Modern macOS (10.7+) accepts PNG payloads inside an .icns container, so all
 * we need is the `icns` header followed by typed elements: a four-character
 * OSType, a big-endian byte length that includes the 8-byte element header,
 * then the PNG stream itself.
 */
export const ICNS_TYPES: ReadonlyArray<readonly [string, number]> = [
  ['icp4', 16],
  ['icp5', 32],
  ['icp6', 64],
  ['ic07', 128],
  ['ic08', 256],
  ['ic09', 512],
  ['ic10', 1024],
  ['ic11', 32],
  ['ic12', 64],
  ['ic13', 256],
  ['ic14', 512],
]

export type IcnsPart = { type: string; png: ArrayBuffer }

function writeAscii(view: DataView, offset: number, text: string) {
  for (let i = 0; i < text.length; i += 1) {
    view.setUint8(offset + i, text.charCodeAt(i))
  }
}

export function buildIcns(parts: IcnsPart[]): Uint8Array<ArrayBuffer> {
  const bodySize = parts.reduce((total, part) => total + 8 + part.png.byteLength, 0)
  const total = 8 + bodySize
  const bytes: Uint8Array<ArrayBuffer> = new Uint8Array(total)
  const view = new DataView(bytes.buffer)

  writeAscii(view, 0, 'icns')
  view.setUint32(4, total, false)

  let offset = 8
  for (const part of parts) {
    if (part.type.length !== 4) throw new Error(`Invalid ICNS element type: ${part.type}`)
    writeAscii(view, offset, part.type)
    view.setUint32(offset + 4, part.png.byteLength + 8, false)
    bytes.set(new Uint8Array(part.png), offset + 8)
    offset += part.png.byteLength + 8
  }

  return bytes
}

/** Structural validation, run before the file is handed to the browser. */
export function describeIcns(bytes: Uint8Array): { total: number; elements: string[] } {
  if (bytes.byteLength < 8) throw new Error('ICNS too short')
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)
  const magic = String.fromCharCode(...bytes.slice(0, 4))
  if (magic !== 'icns') throw new Error('Missing icns magic')
  const total = view.getUint32(4, false)
  if (total !== bytes.byteLength) throw new Error('ICNS length mismatch')
  const elements: string[] = []
  let offset = 8
  while (offset + 8 <= bytes.byteLength) {
    const type = String.fromCharCode(...bytes.slice(offset, offset + 4))
    const length = view.getUint32(offset + 4, false)
    if (length < 8 || offset + length > bytes.byteLength) throw new Error('Bad element length')
    elements.push(type)
    offset += length
  }
  if (offset !== bytes.byteLength) throw new Error('Trailing bytes in ICNS')
  return { total, elements }
}
