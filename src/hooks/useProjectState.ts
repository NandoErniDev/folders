import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { FOLDER_COLORS, buildPalette, type FolderStyle, type Palette } from '../lib/folder'
import { normalizeHex } from '../lib/color'
import type { Subject } from '../lib/subject'

export type LayerMode = 'above' | 'behind'

export type Adjust = {
  scale: number
  x: number
  y: number
  rotation: number
  layer: LayerMode
  shadow: boolean
}

export type Project = {
  subject: Subject | null
  color: string
  style: FolderStyle
  adjust: Adjust
}

const STORAGE_KEY = 'folder-studio.project.v1'
const STYLES: FolderStyle[] = ['standard', 'dark', 'light', 'mono']

export const DEFAULT_ADJUST: Adjust = {
  scale: 1,
  x: 0,
  y: 0,
  rotation: 0,
  layer: 'above',
  shadow: true,
}

const BEHIND_OFFSET = -220

export function defaultProject(): Project {
  return {
    subject: null,
    color: FOLDER_COLORS[0].hex,
    style: 'standard',
    adjust: { ...DEFAULT_ADJUST },
  }
}

const clamp = (value: number, min: number, max: number) =>
  Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : 0

function sanitizeAdjust(value: unknown): Adjust {
  if (!value || typeof value !== 'object') return { ...DEFAULT_ADJUST }
  const raw = value as Partial<Adjust>
  return {
    scale: clamp(Number(raw.scale ?? 1), 0.25, 2.4),
    x: clamp(Number(raw.x ?? 0), -460, 460),
    y: clamp(Number(raw.y ?? 0), -520, 460),
    rotation: clamp(Number(raw.rotation ?? 0), -180, 180),
    layer: raw.layer === 'behind' ? 'behind' : 'above',
    shadow: raw.shadow !== false,
  }
}

function sanitizeSubject(value: unknown): Subject | null {
  if (!value || typeof value !== 'object') return null
  const raw = value as Record<string, unknown>
  const aspect = clamp(Number(raw.aspect ?? 1), 0.05, 20)
  const name = typeof raw.name === 'string' && raw.name.length > 0 ? raw.name.slice(0, 120) : 'Subject'
  if (raw.kind === 'image' && typeof raw.src === 'string' && raw.src.startsWith('data:image/')) {
    return { kind: 'image', src: raw.src, aspect, name }
  }
  if (raw.kind === 'symbol' && typeof raw.symbolId === 'string') {
    return { kind: 'symbol', symbolId: raw.symbolId, aspect: 1, name }
  }
  if (raw.kind === 'abstract' && typeof raw.seed === 'string') {
    return { kind: 'abstract', seed: raw.seed.slice(0, 160), aspect: 1, name }
  }
  return null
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
    return {
      subject: sanitizeSubject(parsed.subject),
      color: color ?? FOLDER_COLORS[0].hex,
      style,
      adjust: sanitizeAdjust(parsed.adjust),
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
  resetAll: () => void
  subjectRevision: number
  canPersist: boolean
}

export function useProjectState(): ProjectController {
  const [project, setProject] = useState<Project>(() => loadProject())
  const [subjectRevision, setSubjectRevision] = useState(0)
  const [canPersist, setCanPersist] = useState(true)
  const firstWrite = useRef(true)

  const palette = useMemo(
    () => buildPalette(project.color, project.style),
    [project.color, project.style],
  )

  const paletteOf = useCallback(
    (style: FolderStyle) => buildPalette(project.color, style),
    [project.color],
  )

  const setSubject = useCallback((subject: Subject | null, keepAdjust = false) => {
    setProject((current) => ({
      ...current,
      subject,
      adjust: keepAdjust ? current.adjust : { ...DEFAULT_ADJUST },
    }))
    setSubjectRevision((revision) => revision + 1)
  }, [])

  const patchAdjust = useCallback((patch: Partial<Adjust>) => {
    setProject((current) => {
      const next = { ...current.adjust, ...patch }
      // Keep the subject visible when it moves from the front to the inside.
      if (patch.layer === 'behind' && next.y > -120) next.y = BEHIND_OFFSET
      if (patch.layer === 'above' && next.y <= -120) next.y = 0
      return { ...current, adjust: sanitizeAdjust(next) }
    })
  }, [])

  const resetAdjust = useCallback(() => {
    setProject((current) => ({
      ...current,
      adjust: {
        ...DEFAULT_ADJUST,
        layer: current.adjust.layer,
        y: current.adjust.layer === 'behind' ? BEHIND_OFFSET : 0,
      },
    }))
  }, [])

  const setColor = useCallback((hex: string) => {
    const normalized = normalizeHex(hex)
    if (!normalized) return
    setProject((current) => ({ ...current, color: normalized }))
  }, [])

  const setStyle = useCallback((style: FolderStyle) => {
    setProject((current) => ({ ...current, style }))
  }, [])

  const resetAll = useCallback(() => {
    setProject(defaultProject())
    setSubjectRevision((revision) => revision + 1)
    try {
      localStorage.removeItem(STORAGE_KEY)
    } catch {
      /* Ignore storage failures — the in-memory project still resets. */
    }
  }, [])

  useEffect(() => {
    if (firstWrite.current) {
      firstWrite.current = false
      return
    }
    const timer = setTimeout(() => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(project))
        setCanPersist(true)
      } catch {
        // Large photographs can exceed the storage quota; the app keeps working.
        setCanPersist(false)
      }
    }, 500)
    return () => clearTimeout(timer)
  }, [project])

  return {
    project,
    palette,
    paletteOf,
    setSubject,
    patchAdjust,
    resetAdjust,
    setColor,
    setStyle,
    resetAll,
    subjectRevision,
    canPersist,
  }
}
