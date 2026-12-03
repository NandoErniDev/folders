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
  /** How much of the computed face lift is applied. */
  faceLift: number
  /** Saturation multiplier for the lit face. */
  faceSat: number
  /** Lightness delta for the back panel (the saturated side of the folder). */
  backDrop: number
  /** How much of that depth the tab's top tone inherits (0 keeps it lit). */
  backTopDrop: number
  /** Saturation multiplier for the back panel. */
  backSat: number
  /** Maximum sRGB chroma of the paper face. */
  chromaCap: number
  /** Hue rotations: the face cools as it catches light, the back stays true. */
  hueFace: number
  hueBack: number
  /** Top highlight strength, inner shadow under the flap, side falloff. */
  rim: number
  inner: number
  side: number
}

/**
 * A style retunes the material itself — how much light the paper face catches,
 * how deep the back falls away — rather than laying a flat tint over one
 * drawing. The standard numbers come from sampling the shipping Finder icon:
 * face ≈ L 72 %, back ≈ L 43 % for Finder blue.
 */
const TUNING: Record<FolderStyle, Tuning> = {
  standard: {
    faceLift: 1,
    faceSat: 1.14,
    backDrop: -0.115,
    backTopDrop: 0,
    backSat: 1.02,
    chromaCap: 0.5,
    hueFace: -5.6,
    hueBack: -2.6,
    rim: 0.12,
    inner: 0.16,
    side: 0.22,
  },
  light: {
    faceLift: 1.22,
    faceSat: 0.98,
    backDrop: -0.055,
    backTopDrop: 0,
    backSat: 0.88,
    chromaCap: 0.42,
    hueFace: -3,
    hueBack: -2,
    rim: 0.16,
    inner: 0.13,
    side: 0.2,
  },
  dark: {
    faceLift: 0,
    faceSat: 0.95,
    backDrop: -0.26,
    // Dark keeps its paper face at the source colour, so the tab has to fall
    // away with it or the folder reads inside out.
    backTopDrop: 0.55,
    backSat: 0.98,
    chromaCap: 0.52,
    hueFace: -2,
    hueBack: -2,
    rim: 0.1,
    inner: 0.17,
    side: 0.3,
  },
  mono: {
    faceLift: 1,
    faceSat: 1,
    backDrop: -0.12,
    backTopDrop: 0,
    backSat: 1,
    chromaCap: 0.1,
    hueFace: 0,
    hueBack: 0,
    rim: 0.12,
    inner: 0.14,
    side: 0.22,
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
 * The lit paper face. It is not simply a tinted version of the chosen colour:
 * the real Finder folder lifts the face well toward white, caps its chroma and
 * shifts the hue a few degrees toward cyan as it catches light. Darker sources
 * need a longer lift; very dark ones stop before the face turns chalky.
 */
function faceColor(source: string, tuning: Tuning): string {
  const hsl = hexToHsl(source)
  const lift = clamp((0.95 - hsl.l) * 0.46, 0.05, 0.2) * tuning.faceLift
  const l = clamp(hsl.l + lift, 0.03, 0.93)
  let s = clamp(hsl.s * tuning.faceSat, 0, 0.96)
  const chroma = (1 - Math.abs(2 * l - 1)) * s
  if (chroma > tuning.chromaCap) s = tuning.chromaCap / (1 - Math.abs(2 * l - 1))
  return hslToHex({ h: hsl.h + tuning.hueFace, s, l })
}

export function buildPalette(hex: string, style: FolderStyle): Palette {
  const tuning = TUNING[style]
  const source = style === 'mono' ? desaturate(hex, 0.92) : hex
  const sourceHsl = hexToHsl(source)
  const frontMid = faceColor(source, tuning)
  const bandLightness = clamp(sourceHsl.l + tuning.backDrop, 0.04, 0.9)
  // The back is not one flat tint either: Apple holds a soft, slightly
  // desaturated tone down the whole tab and only lets the colour deepen over
  // the last stretch, where the paper face meets it. The tab also keeps a few
  // points of light above the band, so near-black folders do not lose the fold.
  const backTop = hslToHex({
    h: sourceHsl.h + tuning.hueBack,
    s: clamp(sourceHsl.s * tuning.backSat * 0.75, 0, 0.9),
    l: clamp(
      sourceHsl.l + 0.002 + tuning.backDrop * tuning.backTopDrop,
      Math.min(0.9, bandLightness + 0.035),
      0.9,
    ),
  })
  const backUpper = hslToHex({
    h: sourceHsl.h + tuning.hueBack,
    s: clamp(sourceHsl.s * tuning.backSat * 0.91, 0, 0.92),
    l: clamp(sourceHsl.l + tuning.backDrop * 0.66, 0.05, 0.9),
  })
  const backBottom = hslToHex({
    h: sourceHsl.h + tuning.hueBack,
    s: clamp(sourceHsl.s * tuning.backSat, 0, 0.95),
    l: bandLightness,
  })

  return {
    frontTop: tone(frontMid, 0.03, 0, -0.4),
    frontSheen: tone(frontMid, 0.008, 0, -0.15),
    frontMid,
    frontLower: tone(frontMid, -0.02, -0.05),
    frontBottom: tone(frontMid, -0.105, -0.14),
    backTop,
    backUpper,
    backBottom,
    rim: tuning.rim,
    inner: tuning.inner,
    side: tuning.side,
    ink: artworkInk(source, frontMid, style === 'dark'),
  }
}

/**
 * The Finder folder silhouette in a 1024 × 1024 canvas, measured against the
 * shipping Big Sur icon: a tab that runs into a low shoulder, a saturated back
 * band, and a light paper face that reaches the outer edge at the sides and
 * bottom (only the rounded top corners reveal the back).
 */
export const FOLDER_GEOMETRY = {
  back:
    'M42 200C42 156 76 124 119 124L310 124C342 124 404 197 470 197L909 197C951 197 982 229 982 271L982 839C982 881 949 914 907 914L117 914C75 914 42 881 42 839Z',
  front:
    'M42 333C42 291 75 258 117 258L907 258C949 258 982 291 982 333L982 839C982 881 949 914 907 914L117 914C75 914 42 881 42 839Z',
  left: 42,
  right: 982,
  frontTop: 258,
  frontBottom: 914,
  backTop: 124,
  stage: { x: 512, y: 586 },
} as const

/** Default longest-edge size of a subject on the front face, in canvas units. */
export const SUBJECT_BASE_SIZE = 430
