import { useRef, useState, type RefObject } from 'react'
import { FolderArt } from './FolderArt'
import { isImageFile } from '../lib/image'
import { ADJUST_LIMITS, type Adjust } from '../hooks/useProjectState'
import type { Palette } from '../lib/folder'
import type { Subject } from '../lib/subject'
import { CopyIcon, DownloadIcon, DragIcon, ResetIcon } from './icons'

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))

type StageProps = {
  svgRef: RefObject<SVGSVGElement | null>
  palette: Palette
  subject: Subject | null
  href: string | null
  adjust: Adjust
  title: string
  onAdjust: (patch: Partial<Adjust>) => void
  onFiles: (files: File[]) => void
  onUnsupportedDrop: () => void
  onOpenPicker: () => void
  onShowApply: () => void
}

export function Stage({
  svgRef,
  palette,
  subject,
  href,
  adjust,
  title,
  onAdjust,
  onFiles,
  onUnsupportedDrop,
  onOpenPicker,
  onShowApply,
}: StageProps) {
  const [fileOver, setFileOver] = useState(false)
  const [moving, setMoving] = useState(false)
  const dragDepth = useRef(0)
  const pointer = useRef<{
    id: number
    startX: number
    startY: number
    originX: number
    originY: number
    scale: number
  } | null>(null)

  const hasSubject = Boolean(subject)

  function handlePointerDown(event: React.PointerEvent<HTMLDivElement>) {
    if (!hasSubject || event.button !== 0) return
    const svg = svgRef.current
    if (!svg) return
    if ((event.target as HTMLElement).closest('button, a, input, [data-no-drag]')) return
    const rect = svg.getBoundingClientRect()
    if (rect.width === 0) return
    pointer.current = {
      id: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      originX: adjust.x,
      originY: adjust.y,
      scale: 1024 / rect.width,
    }
    event.currentTarget.setPointerCapture(event.pointerId)
    setMoving(true)
  }

  function handlePointerMove(event: React.PointerEvent<HTMLDivElement>) {
    const state = pointer.current
    if (!state || state.id !== event.pointerId) return
    const dx = (event.clientX - state.startX) * state.scale
    const dy = (event.clientY - state.startY) * state.scale
    onAdjust({
      x: clamp(state.originX + dx, ADJUST_LIMITS.x.min, ADJUST_LIMITS.x.max),
      y: clamp(state.originY + dy, ADJUST_LIMITS.y.min, ADJUST_LIMITS.y.max),
    })
  }

  function endPointer(event: React.PointerEvent<HTMLDivElement>) {
    if (pointer.current && pointer.current.id === event.pointerId) {
      pointer.current = null
      setMoving(false)
    }
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    if (!hasSubject) return
    const step = event.shiftKey ? 24 : 6
    const moves: Record<string, [number, number]> = {
      ArrowLeft: [-step, 0],
      ArrowRight: [step, 0],
      ArrowUp: [0, -step],
      ArrowDown: [0, step],
    }
    const move = moves[event.key]
    if (!move) return
    event.preventDefault()
    onAdjust({
      x: clamp(adjust.x + move[0], ADJUST_LIMITS.x.min, ADJUST_LIMITS.x.max),
      y: clamp(adjust.y + move[1], ADJUST_LIMITS.y.min, ADJUST_LIMITS.y.max),
    })
  }

  function handleDragEnter(event: React.DragEvent) {
    if (!event.dataTransfer?.types.includes('Files')) return
    event.preventDefault()
    dragDepth.current += 1
    setFileOver(true)
  }

  function handleDragOver(event: React.DragEvent) {
    if (!event.dataTransfer?.types.includes('Files')) return
    event.preventDefault()
    event.dataTransfer.dropEffect = 'copy'
  }

  function handleDragLeave() {
    dragDepth.current = Math.max(0, dragDepth.current - 1)
    if (dragDepth.current === 0) setFileOver(false)
  }

  function handleDrop(event: React.DragEvent) {
    event.preventDefault()
    dragDepth.current = 0
    setFileOver(false)
    const files = Array.from(event.dataTransfer?.files ?? []).filter(isImageFile)
    if (files.length > 0) onFiles(files)
    else onUnsupportedDrop()
  }

  return (
    <div
      className="stage-surface relative flex min-h-[380px] flex-col items-center justify-center gap-2 overflow-hidden px-5 py-7 sm:min-h-[460px] sm:px-8 sm:py-9 lg:min-h-[520px]"
      onDragEnter={handleDragEnter}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      <div
        role="group"
        aria-label={
          hasSubject
            ? 'Folder preview. Drag the subject to reposition, or use the arrow keys.'
            : 'Folder preview'
        }
        tabIndex={hasSubject ? 0 : -1}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={endPointer}
        onPointerCancel={endPointer}
        onKeyDown={handleKeyDown}
        className={[
          'relative w-full max-w-[500px] rounded-[28px] transition-shadow',
          hasSubject ? 'cursor-grab active:cursor-grabbing' : '',
          moving ? 'cursor-grabbing' : '',
        ].join(' ')}
        style={{ touchAction: hasSubject ? 'pan-y' : 'auto' }}
      >
        <FolderArt
          svgRef={svgRef}
          palette={palette}
          subject={subject}
          href={href}
          adjust={adjust}
          uid="icon"
          title={title}
          className={[
            'block h-auto w-full select-none',
            moving ? '' : 'animate-icon-in',
          ].join(' ')}
        />
      </div>

      <p className="mt-1 text-center text-[12.5px] leading-relaxed text-ink-3">
        {hasSubject ? (
          <>Drag the icon to reposition · arrow keys nudge</>
        ) : (
          <>
            Drop an image anywhere · paste with{' '}
            <kbd className="rounded-[5px] border border-hairline bg-surface px-1.5 py-0.5 font-sans text-[11px] text-ink-2">
              ⌘V
            </kbd>{' '}
            · or{' '}
            <button
              type="button"
              onClick={onOpenPicker}
              className="font-medium text-accent underline decoration-1 underline-offset-2 hover:brightness-110"
            >
              choose a file
            </button>
          </>
        )}
      </p>

      <button
        type="button"
        onClick={onShowApply}
        className="text-[11.5px] font-medium text-ink-3 underline decoration-1 underline-offset-2 transition-colors hover:text-ink"
      >
        How to apply it in Finder
      </button>

      {fileOver ? (
        <div
          className="absolute inset-3 z-20 flex flex-col items-center justify-center rounded-[20px] border-2 border-dashed border-accent/70 bg-[color-mix(in_srgb,var(--c-surface)_86%,transparent)] backdrop-blur-[2px] animate-fade-in"
          aria-hidden="true"
        >
          <div className="flex size-12 items-center justify-center rounded-full bg-accent/12 text-accent">
            <DownloadIcon className="size-5" />
          </div>
          <p className="mt-3 text-[14px] font-semibold tracking-[-0.01em]">Drop it on the folder</p>
          <p className="mt-1 text-[12px] text-ink-3">PNG, JPEG, WebP or SVG</p>
        </div>
      ) : null}
    </div>
  )
}

type StageFooterProps = {
  hasSubject: boolean
  busy: string | null
  ready: boolean
  thumb: string | null
  onReset: () => void
  onShowApply: () => void
  onCopy: () => void
  onPng: () => void
  onIcns: () => void
  onDragStart: (event: React.DragEvent<HTMLDivElement>) => void
}

export function StageFooter({
  hasSubject,
  busy,
  ready,
  thumb,
  onReset,
  onShowApply,
  onCopy,
  onPng,
  onIcns,
  onDragStart,
}: StageFooterProps) {
  const working = busy !== null

  return (
    <div className="flex flex-wrap items-center gap-2 border-t border-hairline px-3.5 py-3">
      <button
        type="button"
        className="btn btn-ghost"
        onClick={onReset}
        disabled={!hasSubject}
        title="Reset size, position and rotation"
      >
        <ResetIcon className="size-4" />
        Reset
      </button>
      <button type="button" className="btn btn-ghost hidden sm:inline-flex" onClick={onShowApply}>
        How to apply
      </button>

      <div className="ml-auto flex flex-wrap items-center justify-end gap-2">
        <button
          type="button"
          className="btn btn-secondary"
          onClick={onCopy}
          disabled={working}
          title="Copy a 1024 px PNG, then paste it into Finder's Get Info window"
        >
          <CopyIcon className="size-4" />
          Copy
        </button>

        <div
          role="button"
          tabIndex={0}
          aria-label="Drag the finished icon into Finder, or press to download the PNG"
          title="Drag onto the small icon in Finder's Get Info window"
          draggable={ready}
          onDragStart={onDragStart}
          onClick={() => {
            if (ready) onPng()
          }}
          onKeyDown={(event) => {
            if (!ready) return
            if (event.key === 'Enter' || event.key === ' ') {
              event.preventDefault()
              onPng()
            }
          }}
          className="flex h-[34px] cursor-grab items-center gap-1.5 rounded-full border border-dashed border-[var(--c-hairline-strong)] pl-1 pr-3 text-[12.5px] font-medium text-ink-2 transition hover:border-accent hover:text-ink active:cursor-grabbing aria-disabled:opacity-50"
          aria-disabled={!ready}
        >
          <span className="flex size-6 items-center justify-center overflow-hidden rounded-[7px] bg-fill">
            {ready && thumb ? (
              <img src={thumb} alt="" className="size-full object-cover" draggable={false} />
            ) : (
              <DragIcon className="size-3.5" />
            )}
          </span>
          Drag to Finder
        </div>

        <button
          type="button"
          className="btn btn-secondary"
          onClick={onIcns}
          disabled={working}
          title="Genuine .icns with every macOS size from 16 to 1024 px"
        >
          <DownloadIcon className="size-4" />
          {busy === 'icns' ? 'Building…' : 'ICNS'}
        </button>

        <button
          type="button"
          className="btn btn-primary"
          onClick={onPng}
          disabled={working}
          title="Download a 1024 × 1024 PNG with transparency"
        >
          <DownloadIcon className="size-4" />
          {busy === 'png' ? 'Rendering…' : 'Download PNG'}
        </button>
      </div>
    </div>
  )
}
