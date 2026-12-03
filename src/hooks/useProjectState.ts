import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  FOLDER_COLORS,
  buildPalette,
  type FolderStyle,
  type Palette,
} from '../lib/folder'
import { normalizeHex } from '../lib/color'
import type { Subject } from '../lib/subject'

export type Adjust = {
  scale: number
  x: number
  y: number
  rotation: number
  layer: 'above' | 'behind'
  shadow: boolean
}

export type Project = {
  subject: Subject | null
  color: string
  style: FolderStyle
  adjust: Adjust
}

export const DEFAULT_ADJUST: Adjust = {
  scale: 1,
  x: 0,
  y: 0,
  rotation: 0,
  layer: 'behind',
  shadow: false,
}

const STYLES: FolderStyle[] = ['standard', 'dark', 'light', 'mono']
const STORAGE_KEY = 'folders.project.v1'

function defaultProject(): Project {
  return { subject: null, color: FOLDER_COLORS[0].hex, style: 'standard', adjust: { ...DEFAULT_ADJUST } }
}

function sanitizeSubject(value: unknown): Subject | null {
  if (!value || typeof value !== 'object') return null
  const subject = value as Record<string, unknown>
  const src = typeof subject.src === 'string' ? subject.src : null
  const aspect = typeof subject.aspect === 'number' && Number.isFinite(subject.aspect) ? subject.aspect : null
  if (!src || src.length > 12_000_000 || !aspect || aspect <= 0.01 || aspect > 100) return null
  const label = typeof subject.label === 'string' ? subject.label.slice(0, 80) : 'Subject'
  return { src, aspect, label }
}

function sanitizeAdjust(value: unknown): Adjust {
  const adjust = value && typeof value === 'object' ? (value as Record<string, unknown>) : {}
  const num = (input: unknown, fallback: number, min: number, max: number) =>
    typeof input === 'number' && Number.isFinite(input) ? Math.min(max, Math.max(min, input)) : fallback
  return {
    scale: num(adjust.scale, DEFAULT_ADJUST.scale, 0.4, 1.6),
    x: num(adjust.x, DEFAULT_ADJUST.x, -1024, 1024),
    y: num(adjust.y, DEFAULT_ADJUST.y, -1024, 1024),
    rotation: num(adjust.rotation, DEFAULT_ADJUST.rotation, -180, 180),
    layer: adjust.layer === 'above' ? 'above' : 'behind',
    shadow: adjust.shadow === true,
  }
}

function loadProject(): Project {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return defaultProject()
    const parsed = JSON.parse(raw) as Record<string, unknown>
    const color = typeof parsed.color === 'string' ? normalizeHex(parsed.color) : null
    const style = STYLES.includes(parsed.style as FolderStyle)
      ? (parsed.style as FolderStyle)
      : 'standard'
    const adjust = sanitizeAdjust(parsed.adjust)
    // Projects saved before the folder redraw kept an upward offset for "Inside".
    if (adjust.layer === 'behind' && adjust.y <= -120) adjust.y = 0
    return {
      subject: sanitizeSubject(parsed.subject),
      color: color ?? FOLDER_COLORS[0].hex,
      style,
      adjust,
    }
  } catch {
    return defaultProject()
  }
}

export type ProjectController = {
  project: Project
  palette: Palette
  paletteOf: (style: FolderStyle) => Palette
  setSubject: (subject: Subject | null, keepAdjust?: boolean) => void
  patchAdjust: (patch: Partial<Adjust>) => void
  resetAdjust: () => void
  setColor: (hex: string) => void
  setStyle: (style: FolderStyle) => void
}

/**
 * The subject keeps its position when the folder colour or style changes, so
 * only a new subject or an explicit reset moves it. The whole project is saved
 * so a reload — or a crash — never loses the composition.
 */
export function useProjectState(): ProjectController {
  const [project, setProject] = useState<Project>(loadProject)

  const palette = useMemo(() => buildPalette(project.color, project.style), [project.color, project.style])
  const paletteOf = useCallback((style: FolderStyle) => buildPalette(project.color, style), [project.color])

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(project))
    } catch {
      // Storage can be full or blocked; the session still works without it.
    }
  }, [project])

  const setSubject = useCallback((subject: Subject | null, keepAdjust = false) => {
    setProject((current) => ({
      ...current,
      subject,
      adjust: keepAdjust || !subject ? current.adjust : { ...DEFAULT_ADJUST },
    }))
  }, [])

  const patchAdjust = useCallback((patch: Partial<Adjust>) => {
    setProject((current) => ({ ...current, adjust: { ...current.adjust, ...patch } }))
  }, [])

  const resetAdjust = useCallback(() => {
    setProject((current) => ({ ...current, adjust: { ...DEFAULT_ADJUST, layer: current.adjust.layer } }))
  }, [])

  const setColor = useCallback((hex: string) => {
    setProject((current) => ({ ...current, color: hex }))
  }, [])

  const setStyle = useCallback((style: FolderStyle) => {
    setProject((current) => ({ ...current, style }))
  }, [])

  return { project, palette, paletteOf, setSubject, patchAdjust, resetAdjust, setColor, setStyle }
}
