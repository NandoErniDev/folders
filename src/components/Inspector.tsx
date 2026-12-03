import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { FOLDER_COLORS, STYLE_META, type FolderStyle, type Palette } from '../lib/folder'
import { normalizeHex, readableInk } from '../lib/color'
import type { Subject } from '../lib/subject'
import type { Adjust, LayerMode } from '../hooks/useProjectState'
import {
  CheckIcon,
  ClipboardIcon,
  ImageIcon,
  SparkleIcon,
  TrashIcon,
  UploadIcon,
} from './icons'

function Spinner({ className }: { className?: string }) {
  return (
    <span
      className={[
        'inline-block animate-spin rounded-full border-[1.5px] border-current border-t-transparent',
        className ?? 'size-3.5',
      ].join(' ')}
      aria-hidden="true"
    />
  )
}

function SectionHeader({ title, aside }: { title: string; aside?: React.ReactNode }) {
  return (
    <div className="mb-3.5 flex items-center justify-between">
      <h2 className="text-[12px] font-semibold uppercase tracking-[0.055em] text-ink-3">{title}</h2>
      {aside}
    </div>
  )
}

type InspectorProps = {
  subject: Subject | null
  thumb: string | null
  adjust: Adjust
  color: string
  style: FolderStyle
  paletteOf: (style: FolderStyle) => Palette
  busy: string | null
  onOpenPicker: () => void
  onPaste: () => void
  onRemove: () => void
  onDescribe: (text: string) => void
  onAdjust: (patch: Partial<Adjust>) => void
  onResetAdjust: () => void
  onColor: (hex: string) => void
  onStyle: (style: FolderStyle) => void
  onCutout: () => void
  onOpenSymbols: () => void
}

const SUGGESTIONS = ['Globe', 'Camera', 'Mountain', 'Coffee', 'Terminal', 'Cat', 'Leaf', 'Rocket']

export function Inspector({
  subject,
  thumb,
  adjust,
  color,
  style,
  paletteOf,
  busy,
  onOpenPicker,
  onPaste,
  onRemove,
  onDescribe,
  onAdjust,
  onResetAdjust,
  onColor,
  onStyle,
  onCutout,
  onOpenSymbols,
}: InspectorProps) {
  const [description, setDescription] = useState('')

  function submitDescription(event: React.FormEvent) {
    event.preventDefault()
    if (description.trim().length === 0) return
    onDescribe(description)
    setDescription('')
  }

  const subjectLabel =
    subject === null
      ? null
      : subject.kind === 'image'
        ? 'Image'
        : subject.kind === 'symbol'
          ? 'Symbol'
          : 'Abstract mark'

  return (
    <div className="panel divide-y divide-[var(--c-hairline)] overflow-hidden">
      {/* Subject ------------------------------------------------------------ */}
      <section className="px-5 py-5">
        <SectionHeader title="Subject" aside={
          subject ? (
            <button type="button" className="btn btn-ghost h-7 px-2 text-[12px]" onClick={onRemove}>
              <TrashIcon className="size-3.5" />
              Remove
            </button>
          ) : null
        } />

        {subject ? (
          <div className="mb-4 flex items-center gap-3 rounded-xl border border-hairline bg-raised p-2.5">
            <div className="flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-[9px] bg-fill">
              {thumb ? (
                <img src={thumb} alt="" className="size-full object-contain" />
              ) : (
                <ImageIcon className="size-5 text-ink-3" />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13px] font-medium text-ink">{subject.name}</p>
              <p className="text-[11.5px] text-ink-3">{subjectLabel}</p>
            </div>
            <button
              type="button"
              className="btn btn-secondary h-7 px-2.5 text-[12px]"
              onClick={onOpenPicker}
            >
              Replace
            </button>
          </div>
        ) : (
          <div className="mb-4 flex gap-2">
            <button type="button" className="btn btn-secondary flex-1" onClick={onOpenPicker}>
              <UploadIcon className="size-4" />
              Choose image
            </button>
            <button type="button" className="btn btn-secondary flex-1" onClick={onPaste}>
              <ClipboardIcon className="size-4" />
              Paste
            </button>
          </div>
        )}

        <form onSubmit={submitDescription} className="space-y-2">
          <label className="label block" htmlFor="subject-description">
            Describe a subject
          </label>
          <div className="flex gap-2">
            <input
              id="subject-description"
              className="field"
              placeholder="e.g. mountain at sunrise"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              maxLength={80}
              autoComplete="off"
            />
            <button
              type="submit"
              className="btn btn-secondary shrink-0"
              disabled={description.trim().length === 0 || busy === 'cutout'}
            >
              <SparkleIcon className="size-4" />
              Create
            </button>
          </div>
        </form>

        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {SUGGESTIONS.map((name) => (
            <button
              key={name}
              type="button"
              onClick={() => onDescribe(name)}
              className="rounded-full border border-hairline px-2.5 py-[3px] text-[11.5px] text-ink-2 transition hover:border-hairline-strong hover:bg-fill hover:text-ink"
            >
              {name}
            </button>
          ))}
          <button
            type="button"
            onClick={onOpenSymbols}
            className="rounded-full px-2.5 py-[3px] text-[11.5px] font-medium text-accent transition hover:bg-accent/10"
          >
            All symbols
          </button>
        </div>

        {subject?.kind === 'image' ? (
          <button
            type="button"
            onClick={onCutout}
            disabled={busy !== null}
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg border border-hairline px-3 py-2 text-[12px] font-medium text-ink-2 transition hover:bg-fill hover:text-ink disabled:opacity-50"
          >
            {busy === 'cutout' ? <Spinner /> : <SparkleIcon className="size-3.5" />}
            {busy === 'cutout' ? 'Removing background…' : 'Remove flat background'}
          </button>
        ) : null}
      </section>

      {/* Adjustments ------------------------------------------------------- */}
      <section className={subject ? 'px-5 py-5' : 'px-5 py-5 opacity-45'}>
        <SectionHeader
          title="Adjustments"
          aside={
            <button
              type="button"
              className="text-[11.5px] font-medium text-accent disabled:opacity-50"
              onClick={onResetAdjust}
              disabled={!subject}
            >
              Reset
            </button>
          }
        />

        <div className="space-y-4">
          <SliderRow
            label="Size"
            value={`${Math.round(adjust.scale * 100)}%`}
            min={0.3}
            max={2.2}
            step={0.01}
            current={adjust.scale}
            disabled={!subject}
            onChange={(value) => onAdjust({ scale: value })}
            icon={<span className="text-[13px] leading-none">⤢</span>}
          />
          <SliderRow
            label="Rotation"
            value={`${Math.round(adjust.rotation)}°`}
            min={-180}
            max={180}
            step={1}
            current={adjust.rotation}
            disabled={!subject}
            onChange={(value) => onAdjust({ rotation: value })}
            icon={<span className="text-[13px] leading-none">↻</span>}
          />

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <span className="label">Layering</span>
            </div>
            <div className="seg" role="group" aria-label="Layering">
              {(
                [
                  ['above', 'On top'],
                  ['behind', 'Inside'],
                ] as const
              ).map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  className="seg-item"
                  data-active={adjust.layer === value}
                  aria-pressed={adjust.layer === value}
                  disabled={!subject}
                  onClick={() => onAdjust({ layer: value as LayerMode })}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <label className="flex cursor-pointer items-center justify-between gap-3">
            <span className="text-[12.5px] text-ink-2">Contact shadow</span>
            <span
              className={[
                'toggle relative inline-flex h-[22px] w-[38px] items-center rounded-full transition-colors',
                adjust.shadow ? 'bg-accent' : 'bg-[var(--c-track)]',
                subject ? '' : 'opacity-60',
              ].join(' ')}
            >
              <input
                type="checkbox"
                className="peer sr-only"
                checked={adjust.shadow}
                disabled={!subject}
                onChange={(event) => onAdjust({ shadow: event.target.checked })}
              />
              <span
                className={[
                  'absolute size-[18px] rounded-full bg-white shadow-sm transition-transform',
                  adjust.shadow ? 'translate-x-[18px]' : 'translate-x-[2px]',
                ].join(' ')}
              />
            </span>
          </label>
        </div>
      </section>

      {/* Colour ------------------------------------------------------------ */}
      <section className="px-5 py-5">
        <SectionHeader title="Folder colour" />
        <ColourGrid color={color} onColor={onColor} />
      </section>

      {/* Style ------------------------------------------------------------- */}
      <section className="px-5 py-5">
        <SectionHeader title="Style" />
        <div className="grid grid-cols-4 gap-2">
          {STYLE_META.map((item) => {
            const palette = paletteOf(item.id)
            const active = style === item.id
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onStyle(item.id)}
                aria-pressed={active}
                title={item.hint}
                className={[
                  'group flex flex-col items-center gap-1.5 rounded-xl border p-2 transition',
                  active
                    ? 'border-transparent bg-[var(--c-fill)] ring-[1.5px] ring-accent'
                    : 'border-hairline hover:bg-[var(--c-fill)]',
                ].join(' ')}
              >
                <MiniFolder palette={palette} />
                <span className="text-[11px] font-medium text-ink-2 group-hover:text-ink">
                  {item.name}
                </span>
              </button>
            )
          })}
        </div>
      </section>
    </div>
  )
}

function SliderRow({
  label,
  value,
  min,
  max,
  step,
  current,
  disabled,
  onChange,
  icon,
}: {
  label: string
  value: string
  min: number
  max: number
  step: number
  current: number
  disabled?: boolean
  onChange: (value: number) => void
  icon: React.ReactNode
}) {
  const percent = ((current - min) / (max - min)) * 100
  return (
    <div>
      <div className="mb-1 flex items-center justify-between">
        <span className="label flex items-center gap-1.5">
          <span className="text-ink-3" aria-hidden="true">
            {icon}
          </span>
          {label}
        </span>
        <span className="font-mono text-[11px] tabular-nums text-ink-2">{value}</span>
      </div>
      <input
        type="range"
        className="slider"
        min={min}
        max={max}
        step={step}
        value={current}
        disabled={disabled}
        aria-label={label}
        onChange={(event) => onChange(Number(event.target.value))}
        style={{ '--pct': `${Math.max(0, Math.min(100, percent))}%` } as CSSProperties}
      />
    </div>
  )
}

function MiniFolder({ palette }: { palette: Palette }) {
  return (
    <svg viewBox="0 0 64 50" className="h-[30px] w-[38px]" aria-hidden="true">
      <path
        d="M3 13C3 9.5 5.8 7 9.5 7H25c3 0 6 3.5 9 5.5H55c2.8 0 5 2 5 4.8V39c0 2.8-2.2 5-5 5H8c-2.8 0-5-2.2-5-5Z"
        fill={palette.backUpper}
      />
      <path d="M3 20c0-2.8 2.2-5 5-5h48c2.8 0 5 2.2 5 5v19c0 2.8-2.2 5-5 5H8c-2.8 0-5-2.2-5-5Z" fill={palette.frontMid} />
      <path d="M3 20c0-2.8 2.2-5 5-5h48c2.8 0 5 2.2 5 5v2.5H3V20Z" fill="#FFFFFF" fillOpacity="0.32" />
    </svg>
  )
}

function ColourGrid({ color, onColor }: { color: string; onColor: (hex: string) => void }) {
  const [hexDraft, setHexDraft] = useState(color)
  const [invalid, setInvalid] = useState(false)
  const nativeInput = useRef<HTMLInputElement>(null)
  const swatches = useRef<Array<HTMLButtonElement | null>>([])
  const selected = FOLDER_COLORS.findIndex(
    (entry) => entry.hex.toUpperCase() === color.toUpperCase(),
  )
  const [focusIndex, setFocusIndex] = useState(selected >= 0 ? selected : 0)

  useEffect(() => {
    setHexDraft(color.replace('#', ''))
    setInvalid(false)
  }, [color])

  useEffect(() => {
    if (selected >= 0) setFocusIndex(selected)
  }, [selected])

  /** Arrow keys move focus and selection together, as a radio group should. */
  function moveFocus(to: number) {
    const count = FOLDER_COLORS.length
    const index = ((to % count) + count) % count
    setFocusIndex(index)
    swatches.current[index]?.focus()
    onColor(FOLDER_COLORS[index].hex)
  }

  function commitHex() {
    const normalized = normalizeHex(hexDraft)
    if (normalized) {
      onColor(normalized)
      setInvalid(false)
    } else {
      setInvalid(true)
    }
  }

  const activeName = useMemo(
    () => FOLDER_COLORS.find((entry) => entry.hex.toUpperCase() === color.toUpperCase())?.name,
    [color],
  )

  return (
    <div>
      <div role="radiogroup" aria-label="Folder colour" className="grid grid-cols-6 gap-2">
        {FOLDER_COLORS.map((entry, index) => {
          const active = entry.hex.toUpperCase() === color.toUpperCase()
          return (
            <button
              key={entry.id}
              ref={(node) => {
                swatches.current[index] = node
              }}
              type="button"
              role="radio"
              aria-checked={active}
              aria-label={entry.name}
              title={entry.name}
              tabIndex={index === focusIndex ? 0 : -1}
              onKeyDown={(event) => {
                if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
                  event.preventDefault()
                  moveFocus(index + 1)
                } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
                  event.preventDefault()
                  moveFocus(index - 1)
                } else if (event.key === 'Home') {
                  event.preventDefault()
                  moveFocus(0)
                } else if (event.key === 'End') {
                  event.preventDefault()
                  moveFocus(FOLDER_COLORS.length - 1)
                }
              }}
              onClick={() => onColor(entry.hex)}
              className="relative flex aspect-square w-full items-center justify-center rounded-full transition duration-150 hover:scale-[1.06] active:scale-95"
              style={{
                backgroundColor: entry.hex,
                boxShadow: active
                  ? '0 0 0 2px var(--c-surface), 0 0 0 3.5px var(--c-ink), inset 0 0 0 1px rgba(0,0,0,0.10)'
                  : 'inset 0 0 0 1px rgba(0,0,0,0.12)',
              }}
            >
              <span
                className="pointer-events-none absolute inset-0 flex items-center justify-center"
                style={{ color: readableInk(entry.hex) }}
              >
                {active ? <CheckIcon className="size-3.5" strokeWidth={2.4} /> : null}
              </span>
            </button>
          )
        })}
      </div>

      <div className="mt-3 flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          <button
            type="button"
            aria-label="Pick a custom colour"
            title="Custom colour"
            onClick={() => nativeInput.current?.click()}
            className="relative size-[26px] shrink-0 overflow-hidden rounded-full"
            style={{
              backgroundColor: color,
              boxShadow: 'inset 0 0 0 1px rgba(0,0,0,0.14)',
            }}
          >
            <input
              ref={nativeInput}
              type="color"
              value={color}
              onChange={(event) => onColor(event.target.value.toUpperCase())}
              className="absolute inset-0 size-full cursor-pointer opacity-0"
              tabIndex={-1}
              aria-hidden="true"
            />
          </button>
          <div
            className={[
              'flex items-center rounded-lg border bg-raised px-2 py-1 transition-colors',
              invalid ? 'border-red-500/60' : 'border-hairline',
            ].join(' ')}
          >
            <span className="pr-1 text-[12px] text-ink-3">#</span>
            <input
              value={hexDraft}
              onChange={(event) => {
                setHexDraft(event.target.value.replace(/[^0-9a-fA-F]/g, '').toUpperCase())
                setInvalid(false)
              }}
              onBlur={commitHex}
              onKeyDown={(event) => {
                if (event.key === 'Enter') {
                  event.preventDefault()
                  commitHex()
                }
              }}
              maxLength={6}
              spellCheck={false}
              aria-label="Hex colour"
              aria-invalid={invalid}
              aria-describedby={invalid ? 'hex-error' : undefined}
              className="w-[62px] bg-transparent font-mono text-[12px] uppercase tracking-wide text-ink outline-none"
            />
          </div>
        </div>
        <span className="truncate text-[11px] text-ink-3">{activeName ?? 'Custom'}</span>
      </div>
      {invalid ? (
        <p id="hex-error" role="alert" className="mt-1.5 pl-[34px] text-[11px] text-[#e5484d]">
          Use 6 hex digits, 0–9 or A–F.
        </p>
      ) : null}
    </div>
  )
}
