import { useId, useRef, type KeyboardEvent } from 'react'
import {
  FOLDER_COLORS,
  FOLDER_GEOMETRY,
  STYLE_META,
  type FolderStyle,
  type Palette,
} from '../lib/folder'
import type { Adjust, Project, ProjectController } from '../hooks/useProjectState'
import { normalizeHex } from '../lib/color'

type InspectorProps = {
  controller: ProjectController
  project: Project
  palette: Palette
}

const LAYERS: { id: Adjust['layer']; name: string; hint: string }[] = [
  { id: 'behind', name: 'Inside', hint: 'Subject sits on the paper' },
  { id: 'above', name: 'On top', hint: 'Subject floats over the folder' },
]

export function Inspector({ controller, project, palette }: InspectorProps) {
  const { subject, adjust } = project

  return (
    <aside
      aria-label="Folder options"
      className="panel flex w-full shrink-0 flex-col gap-6 overflow-y-auto p-4 lg:w-[348px] lg:p-5"
    >
      <Section title="Subject">
        <SubjectPanel controller={controller} hasSubject={Boolean(subject)} />
      </Section>

      <Section title="Adjust" muted={!subject}>
        <AdjustPanel controller={controller} adjust={adjust} disabled={!subject} />
      </Section>

      <Section title="Colour">
        <ColorPanel controller={controller} color={project.color} palette={palette} />
      </Section>

      <Section title="Style">
        <StylePanel controller={controller} style={project.style} paletteOf={controller.paletteOf} />
      </Section>
    </aside>
  )
}

function Section({
  title,
  muted = false,
  children,
}: {
  title: string
  muted?: boolean
  children: React.ReactNode
}) {
  return (
    <section className={muted ? 'opacity-60' : undefined}>
      <h2 className="mb-2.5 text-[11px] font-semibold uppercase tracking-[0.09em] text-[var(--ink-3)]">
        {title}
      </h2>
      {children}
    </section>
  )
}

function SubjectPanel({
  controller,
  hasSubject,
}: {
  controller: ProjectController
  hasSubject: boolean
}) {
  const input = useRef<HTMLInputElement>(null)

  return (
    <div className="flex flex-col gap-3">
      <div className="grid grid-cols-2 gap-2">
        <button type="button" className="btn" onClick={() => input.current?.click()}>
          Upload image
        </button>
        <button
          type="button"
          className="btn"
          onClick={() => controller.setSubject(null)}
          disabled={!hasSubject}
        >
          Remove
        </button>
      </div>
      <input
        ref={input}
        type="file"
        accept="image/*"
        className="sr-only"
        tabIndex={-1}
        onChange={(event) => {
          controller.setSubject(event.target.files?.[0] ?? null)
          event.target.value = ''
        }}
      />
      <p className="text-[12px] leading-relaxed text-[var(--ink-3)]">
        Drop an image on the folder, paste one with ⌘V, or pick a symbol in the toolbar.
      </p>
    </div>
  )
}

function AdjustPanel({
  controller,
  adjust,
  disabled,
}: {
  controller: ProjectController
  adjust: Adjust
  disabled: boolean
}) {
  return (
    <fieldset disabled={disabled} className="flex flex-col gap-4 disabled:pointer-events-none">
      <div className="grid grid-cols-2 gap-2" role="group" aria-label="Subject layer">
        {LAYERS.map((layer) => {
          const active = adjust.layer === layer.id
          return (
            <button
              key={layer.id}
              type="button"
              aria-pressed={active}
              title={layer.hint}
              onClick={() => controller.patchAdjust({ layer: layer.id })}
              className={`rounded-xl border px-2.5 py-2 text-[12.5px] font-medium transition ${
                active
                  ? 'border-[var(--accent)] bg-[var(--accent-quiet)] text-[var(--ink)]'
                  : 'border-[var(--line)] text-[var(--ink-2)] hover:border-[var(--line-strong)]'
              }`}
            >
              {layer.name}
            </button>
          )
        })}
      </div>

      <Slider
        label="Size"
        value={adjust.scale}
        min={0.4}
        max={1.6}
        step={0.01}
        onChange={(scale) => controller.patchAdjust({ scale })}
      />
      <Slider
        label="Rotation"
        value={adjust.rotation}
        min={-180}
        max={180}
        step={1}
        suffix="°"
        onChange={(rotation) => controller.patchAdjust({ rotation })}
      />

      <div className="flex items-center justify-between gap-3">
        <span className="text-[12.5px] font-medium text-[var(--ink-2)]">Position</span>
        <button
          type="button"
          className="btn h-7 px-2 text-[12px]"
          onClick={() => controller.patchAdjust({ x: 0, y: 0 })}
        >
          Center
        </button>
      </div>

      <NudgePad adjust={adjust} onNudge={(x, y) => controller.patchAdjust({ x, y })} />

      <label className="flex cursor-pointer items-center justify-between gap-3 text-[12.5px] font-medium text-[var(--ink-2)]">
        <span>Soft shadow</span>
        <input
          type="checkbox"
          checked={adjust.shadow}
          onChange={(event) => controller.patchAdjust({ shadow: event.target.checked })}
          className="peer sr-only"
        />
        <span
          aria-hidden="true"
          className="relative h-5 w-9 rounded-full bg-[var(--line-strong)] transition peer-checked:bg-[var(--accent)] peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[var(--focus)] after:absolute after:left-0.5 after:top-0.5 after:h-4 after:w-4 after:rounded-full after:bg-white after:shadow after:transition-all peer-checked:after:left-[18px]"
        />
      </label>

      <button type="button" className="btn" onClick={() => controller.resetAdjust()}>
        Reset adjustments
      </button>
    </fieldset>
  )
}

function Slider({
  label,
  value,
  min,
  max,
  step,
  suffix,
  onChange,
}: {
  label: string
  value: number
  min: number
  max: number
  step: number
  suffix?: string
  onChange: (value: number) => void
}) {
  const id = useId()
  return (
    <div>
      <div className="mb-1.5 flex items-baseline justify-between">
        <label htmlFor={id} className="text-[12.5px] font-medium text-[var(--ink-2)]">
          {label}
        </label>
        <span className="tabular-nums text-[12px] text-[var(--ink-3)]">
          {Math.round(value * (suffix ? 1 : 100))}
          {suffix ?? '%'}
        </span>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        className="range"
      />
    </div>
  )
}

function NudgePad({ adjust, onNudge }: { adjust: Adjust; onNudge: (x: number, y: number) => void }) {
  const step = 8
  const moves: { key: string; dx: number; dy: number; label: string; className: string }[] = [
    { key: 'up', dx: 0, dy: -1, label: 'Move up', className: 'col-start-2 row-start-1' },
    { key: 'left', dx: -1, dy: 0, label: 'Move left', className: 'col-start-1 row-start-2' },
    { key: 'reset', dx: 0, dy: 0, label: 'Centre subject', className: 'col-start-2 row-start-2' },
    { key: 'right', dx: 1, dy: 0, label: 'Move right', className: 'col-start-3 row-start-2' },
    { key: 'down', dx: 0, dy: 1, label: 'Move down', className: 'col-start-2 row-start-3' },
  ]
  return (
    <div className="grid w-full grid-cols-3 gap-1.5" aria-label="Nudge subject">
      {moves.map((move) => (
        <button
          key={move.key}
          type="button"
          aria-label={move.label}
          className={`${move.className} flex h-8 items-center justify-center rounded-lg border border-[var(--line)] text-[var(--ink-2)] transition hover:border-[var(--line-strong)] hover:text-[var(--ink)]`}
          onClick={() => onNudge(adjust.x + move.dx * step, adjust.y + move.dy * step)}
        >
          {move.key === 'reset' ? (
            <span className="h-1.5 w-1.5 rounded-full bg-current" />
          ) : (
            <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" aria-hidden="true">
              <path
                d={
                  move.key === 'up'
                    ? 'M8 4l4 5H4z'
                    : move.key === 'down'
                      ? 'M8 12L4 7h8z'
                      : move.key === 'left'
                        ? 'M4 8l5-4v8z'
                        : 'M12 8l-5 4V4z'
                }
                fill="currentColor"
              />
            </svg>
          )}
        </button>
      ))}
    </div>
  )
}

function ColorPanel({
  controller,
  color,
  palette,
}: {
  controller: ProjectController
  color: string
  palette: Palette
}) {
  const input = useRef<HTMLInputElement>(null)
  const activeIndex = Math.max(
    0,
    FOLDER_COLORS.findIndex((entry) => entry.hex.toLowerCase() === color.toLowerCase()),
  )

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (!['ArrowRight', 'ArrowLeft', 'ArrowUp', 'ArrowDown'].includes(event.key)) return
    event.preventDefault()
    const delta = event.key === 'ArrowRight' || event.key === 'ArrowDown' ? 1 : -1
    const next = (activeIndex + delta + FOLDER_COLORS.length) % FOLDER_COLORS.length
    controller.setColor(FOLDER_COLORS[next].hex)
    const group = event.currentTarget
    requestAnimationFrame(() => {
      group.querySelector<HTMLButtonElement>(`[data-index="${next}"]`)?.focus()
    })
  }

  return (
    <div className="flex flex-col gap-3">
      <div
        role="radiogroup"
        aria-label="Folder colour"
        onKeyDown={onKeyDown}
        className="grid grid-cols-6 gap-2"
      >
        {FOLDER_COLORS.map((entry, index) => {
          const active = entry.hex.toLowerCase() === color.toLowerCase()
          return (
            <button
              key={entry.id}
              type="button"
              role="radio"
              aria-checked={active}
              aria-label={entry.name}
              title={entry.name}
              tabIndex={active ? 0 : -1}
              data-index={index}
              onClick={() => controller.setColor(entry.hex)}
              className={`relative aspect-square rounded-full transition ${
                active
                  ? 'ring-2 ring-[var(--accent)] ring-offset-2 ring-offset-[var(--panel)]'
                  : 'ring-1 ring-black/10 hover:ring-black/25'
              }`}
              style={{ background: entry.hex }}
            />
          )
        })}
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => input.current?.click()}
          className="flex h-8 flex-1 items-center gap-2 rounded-lg border border-[var(--line)] px-2.5 text-left text-[12px] text-[var(--ink-2)] transition hover:border-[var(--line-strong)]"
        >
          <span
            className="h-3.5 w-3.5 rounded-full ring-1 ring-black/10"
            style={{ background: palette.frontMid }}
            aria-hidden="true"
          />
          Custom colour
        </button>
        <output className="tabular-nums text-[11.5px] uppercase text-[var(--ink-3)]">
          {color.toUpperCase()}
        </output>
        <input
          ref={input}
          type="color"
          value={color}
          aria-label="Custom colour"
          className="sr-only"
          onChange={(event) => {
            const hex = normalizeHex(event.target.value)
            if (hex) controller.setColor(hex)
          }}
        />
      </div>
    </div>
  )
}

function StylePanel({
  controller,
  style,
  paletteOf,
}: {
  controller: ProjectController
  style: FolderStyle
  paletteOf: (style: FolderStyle) => Palette
}) {
  return (
    <div className="grid grid-cols-4 gap-2">
      {STYLE_META.map((entry) => {
        const active = entry.id === style
        return (
          <button
            key={entry.id}
            type="button"
            aria-pressed={active}
            title={entry.hint}
            onClick={() => controller.setStyle(entry.id)}
            className={`flex flex-col items-center gap-1.5 rounded-xl border px-1 py-2 transition ${
              active
                ? 'border-[var(--accent)] bg-[var(--accent-quiet)]'
                : 'border-[var(--line)] hover:border-[var(--line-strong)]'
            }`}
          >
            <MiniFolder palette={paletteOf(entry.id)} />
            <span className="text-[11.5px] font-medium text-[var(--ink-2)]">{entry.name}</span>
          </button>
        )
      })}
    </div>
  )
}

/** The style swatches use the same silhouette the editor draws. */
function MiniFolder({ palette }: { palette: Palette }) {
  return (
    <svg viewBox="42 116 940 806" className="h-[30px] w-[38px]" aria-hidden="true">
      <path d={FOLDER_GEOMETRY.back} fill={palette.backBottom} />
      <path d={FOLDER_GEOMETRY.front} fill={palette.frontMid} />
    </svg>
  )
}
