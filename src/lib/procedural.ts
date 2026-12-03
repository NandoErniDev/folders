/** FNV-1a — small, stable, and good enough to seed generative marks. */
export function hashString(input: string): number {
  let hash = 0x811c9dc5
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i)
    hash = Math.imul(hash, 0x01000193)
  }
  return hash >>> 0
}

const round = (value: number) => Math.round(value * 10) / 10
const point = (angle: number, radius: number) => {
  const radians = (angle * Math.PI) / 180
  return { x: round(100 + Math.cos(radians) * radius), y: round(100 + Math.sin(radians) * radius) }
}

/**
 * Turns any phrase into a deliberate-looking abstract mark. Five curated
 * compositions are parameterised by a hash of the phrase, so the result is
 * stable for the same words but varied across subjects — never a random mess.
 */
export function abstractMarkBody(seed: string): string {
  const hash = hashString(seed.toLowerCase().trim() || 'folder')
  const family = hash % 5
  const turn = (hash >>> 7) % 360
  const a = (hash >>> 3) % 17
  const b = (hash >>> 11) % 13

  if (family === 0) {
    // Rosette: a ring of petals around a solid heart.
    const petals = 6 + (a % 3)
    const ring = 32 + (b % 8)
    const petal = Array.from({ length: petals }, (_, index) => {
      const angle = round((360 / petals) * index)
      return `<ellipse cx="100" cy="${100 - ring}" rx="10.5" ry="27" transform="rotate(${angle} 100 100)"/>`
    }).join('')
    return `${petal}<circle cx="100" cy="100" r="12" fill="currentColor" stroke="none"/>`
  }

  if (family === 1) {
    // Orbit: a solid ring, a broken ring and a satellite.
    const inner = 38 + (a % 8)
    const outer = 76 + (b % 5)
    const satellite = point(turn, outer)
    return `<circle cx="100" cy="100" r="${inner}"/><circle cx="100" cy="100" r="${outer}" stroke-dasharray="${round(outer * 1.5)} ${round(outer * 0.62)}" transform="rotate(${turn} 100 100)"/><circle cx="100" cy="100" r="10" fill="currentColor" stroke="none"/><circle cx="${satellite.x}" cy="${satellite.y}" r="9" fill="currentColor" stroke="none"/>`
  }

  if (family === 2) {
    // Triskelion: three sweeping blades and an anchor dot.
    const blades = Array.from({ length: 3 }, (_, index) => {
      const start = turn + index * 120
      const from = point(start, 57)
      const to = point(start + 92, 57)
      return `<path d="M${from.x} ${from.y}A57 57 0 0 1 ${to.x} ${to.y}"/>`
    }).join('')
    return `${blades}<circle cx="100" cy="100" r="10" fill="currentColor" stroke="none"/>`
  }

  if (family === 3) {
    // Eclipse: one drawn disc, one solid disc, one small satellite.
    const offset = point(turn, 24 + (a % 8))
    const satellite = point(turn + 180, 76)
    return `<circle cx="100" cy="100" r="60"/><circle cx="${offset.x}" cy="${offset.y}" r="${28 + (b % 6)}" fill="currentColor" stroke="none"/><circle cx="${satellite.x}" cy="${satellite.y}" r="7" fill="currentColor" stroke="none"/>`
  }

  // Ribbon: three flowing lines with alternating weight.
  const y = 78 + (a % 10)
  const wave = (offsetY: number, amp: number) =>
    `M26 ${round(offsetY)}C52 ${round(offsetY - amp)} 74 ${round(offsetY + amp)} 100 ${round(offsetY)}S148 ${round(offsetY - amp)} 174 ${round(offsetY)}`
  return `<path d="${wave(y, 20)}" stroke-width="12"/><path d="${wave(y + 26, 20)}" stroke-width="7"/><path d="${wave(y + 46, 20)}" stroke-width="12"/>`
}
