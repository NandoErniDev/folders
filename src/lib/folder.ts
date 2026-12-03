import { hslToHex, hexToHsl, desaturate, mix, contrastRatio, luminance } from './color'

export type FolderStyle = 'standard' | 'dark' | 'light' | 'mono'

export type FolderColor = { id: string; name: string; hex: string }

export const FOLDER_COLORS: FolderColor[] = [
  { id: 'blue', name: 'Finder blue', hex: '#2C9BE8' },
  { id: 'graphite', name: 'Graphite', hex: '#5E6268' },
  { id: 'silver', name: 'Silver', hex: '#C3C8CF' },
  { id: 'black', name: 'Black', hex: '#2C2C2F' },
  { id: 'red', name: 'Red', hex: '#E03B41' },
  { id: 'orange', name: 'Orange', hex: '#EE8A24' },
  { id: 'yellow', name: 'Yellow', hex: '#F1C13A' },
  { id: 'green', name: 'Green', hex: '#31AE49' },
  { id: 'teal', name: 'Teal', hex: '#149A9A' },
  { id: 'cyan', name: 'Cyan', hex: '#20A8D2' },
  { id: 'purple', name: 'Purple', hex: '#8A5CF5' },
  { id: 'pink', name: 'Pink', hex: '#EE5DA4' },
]

export const STYLE_META: { id: FolderStyle; name: string; hint: string }[] = [
  { id: 'standard', name: 'Standard', hint: 'Finder' },
  { id: 'dark', name: 'Dark', hint: 'Deep tonal' },
  { id: 'light', name: 'Light', hint: 'Soft pastel' },
  { id: 'mono', name: 'Mono', hint: 'Desaturated' },
]

type Tuning = {
  /** Front face: lightness offset and saturation offset from the chosen colour. */
  face: [number, number]
  /** Back panel: lightness/saturation offsets from the chosen colour. */
  back: [number, number]
  /** White edge opacity, top inner shadow and side falloff. */
  rim: number
  inner: number
  side: number
}

/**
 * A style retunes the material itself — how much light the face catches, how
 * deep the back falls away — rather than laying a flat tint over one drawing.
 * The offsets were measured against the shipping Big Sur folder icon.
 */
const TUNING: Record<FolderStyle, Tuning> = {
  standard: {
    face: [0.18, 0.12],
    back: [-0.045, -0.14],
    rim: 0.22,
    inner: 0.02,
    side: 0.05,
  },
  light: {
    face: [0.26, 0.02],
    back: [-0.015, -0.26],
    rim: 0.3,
    inner: 0.02,
    side: 0.045,
  },
  dark: {
    face: [-0.14, 0.02],
    back: [-0.3, -0.1],
    rim: 0.12,
    inner: 0.06,
    side: 0.12,
  },
  mono: {
    face: [0.18, 0.04],
    back: [-0.05, -0.02],
    rim: 0.2,
    inner: 0.02,
    side: 0.05,
  },
}

export type Palette = {
  frontTop: string
  frontSheen: string
  frontMid: string
  frontLower: string
  frontBottom: string
  backTop: string
  backUpper: string
  backBottom: string
  rim: number
  inner: number
  side: number
  ink: string
}

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))

/**
 * Light or darken in HSL. Mixing toward white would bleach the hue, which is
 * why a recoloured Finder folder can end up looking grey instead of coloured.
 */
function tone(hex: string, dl: number, ds = 0, dh = 0): string {
  const hsl = hexToHsl(hex)
  return hslToHex({
    h: hsl.h + dh,
    s: clamp(hsl.s + ds, 0, 1),
    l: clamp(hsl.l + dl, 0.03, 0.94),
  })
}

/** Keeps the hue but pushes until the artwork reads against the folder face. */
function artworkInk(base: string, face: string, dense: boolean): string {
  const start = dense ? tone(base, 0.26, -0.05) : tone(base, -0.2, 0.04)
  if (contrastRatio(start, face) >= 2.4) return start
  const toward = luminance(face) > 0.4 ? '#000000' : '#FFFFFF'
  for (let step = 1; step <= 8; step += 1) {
    const candidate = mix(start, toward, step * 0.1)
    if (contrastRatio(candidate, face) >= 2.4) return candidate
  }
  return luminance(face) > 0.4 ? '#141416' : '#FFFFFF'
}

/**
 * The lit paper face. Lightening in HSL alone turns saturated mid-tones into
 * neon, so darker colours get a longer lift and the chroma is capped at the
 * level the real icon's face uses (~0.52 sRGB). Near-neutral colours lift by
 * their nominal amount and stay neutral instead of picking up a blue cast.
 */
function materialFace(source: string, face: [number, number]): string {
  const [lift, sat] = face
  const hsl = hexToHsl(source)
  const liftMore = hsl.s > 0.28 ? Math.max(0, 0.42 - hsl.l) * 0.5 : 0
  const l = clamp(hsl.l + lift + liftMore, 0.03, 0.93)
  let s = clamp(hsl.s * (1 + sat), 0, 0.96)
  const maxChroma = 0.55
  const chroma = (1 - Math.abs(2 * l - 1)) * s
  if (chroma > maxChroma) s = maxChroma / (1 - Math.abs(2 * l - 1))
  // The shipping icon warms toward cyan as the paper catches light, which is
  // what keeps a recoloured folder reading as Apple's material and not a tint.
  return hslToHex({ h: hsl.h + (lift >= 0 ? -3.2 : 1.2), s, l })
}

export function buildPalette(hex: string, style: FolderStyle): Palette {
  const tuning = TUNING[style]
  const source = style === 'mono' ? desaturate(hex, 0.92) : hex
  const lift = tuning.face[0] >= 0 ? -3.2 : 1.2
  const frontMid = materialFace(source, tuning.face)
  const back = tone(source, tuning.back[0], tuning.back[1], lift * 0.25)

  return {
    frontTop: tone(frontMid, 0.045, 0, -0.6),
    frontSheen: tone(frontMid, 0.02, 0, -0.3),
    frontMid,
    frontLower: tone(frontMid, -0.02),
    frontBottom: tone(frontMid, -0.09),
    backTop: tone(back, 0.07),
    backUpper: tone(back, 0.02),
    backBottom: tone(back, -0.04),
    rim: tuning.rim,
    inner: tuning.inner,
    side: tuning.side,
    ink: artworkInk(source, frontMid, style === 'dark'),
  }
}

/**
 * The Finder folder silhouette in a 1024 × 1024 canvas, measured against the
 * Big Sur icon: a broad tab, a narrow visible band of darker back panel, then a
 * light front face inset on every side.
 */
export const FOLDER_GEOMETRY = {
  back:
    'M40 158C40 130 62 108 90 108L356 108C398 108 426 124 448 156C460 174 476 184 498 184L936 184C964 184 986 206 986 234L986 860C986 888 964 910 936 910L90 910C62 910 40 888 40 860Z',
  front:
    'M49 290C49 267 67 251 90 251L934 251C957 251 975 267 975 290L975 838C975 861 957 877 934 877L90 877C67 877 49 861 49 838Z',
  frontTop: 251,
  frontBottom: 877,
  backTop: 108,
  shoulder: 184,
  stage: { x: 512, y: 564 },
} as const

/** Default longest-edge size of a subject on the front face, in canvas units. */
export const SUBJECT_BASE_SIZE = 430
