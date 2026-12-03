import { useEffect, useRef, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { CheckIcon, CloseIcon, CopyIcon, DragIcon } from './icons'
import { SymbolPicker } from './SymbolPicker'

type DialogProps = {
  title: string
  subtitle?: string
  onClose: () => void
  children: ReactNode
  footer?: ReactNode
  wide?: boolean
}

function Dialog({ title, subtitle, onClose, children, footer, wide }: DialogProps) {
  const panelRef = useRef<HTMLDivElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const previouslyFocused = document.activeElement as HTMLElement | null
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeRef.current?.focus()

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        event.preventDefault()
        onClose()
        return
      }
      if (event.key !== 'Tab') return
      const panel = panelRef.current
      if (!panel) return
      const focusable = Array.from(
        panel.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [href], input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])',
        ),
      ).filter((element) => element.offsetParent !== null)
      if (focusable.length === 0) return
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = previousOverflow
      previouslyFocused?.focus?.()
    }
  }, [onClose])

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-6">
      <div className="dialog-backdrop absolute inset-0 animate-fade-in" onClick={onClose} aria-hidden="true" />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={[
          'relative z-10 flex max-h-[92vh] w-full flex-col overflow-hidden rounded-t-[24px] border border-hairline bg-surface shadow-[var(--shadow-float)] animate-pop-in sm:rounded-[22px]',
          wide ? 'sm:max-w-[520px]' : 'sm:max-w-[460px]',
        ].join(' ')}
      >
        <div className="flex items-start gap-3 px-5 pb-3 pt-5">
          <div className="min-w-0 flex-1">
            <h2 className="text-[17px] font-semibold tracking-[-0.015em] text-ink">{title}</h2>
            {subtitle ? <p className="mt-1 text-[12.5px] leading-relaxed text-ink-3">{subtitle}</p> : null}
          </div>
          <button ref={closeRef} type="button" className="icon-btn -mr-1 -mt-1" onClick={onClose} aria-label="Close">
            <CloseIcon className="size-4" />
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-5">{children}</div>
        {footer ? (
          <div className="flex flex-wrap items-center justify-end gap-2 border-t border-hairline bg-raised px-5 py-3">
            {footer}
          </div>
        ) : null}
      </div>
    </div>,
    document.body,
  )
}

export function ApplyDialog({ onClose, onCopy }: { onClose: () => void; onCopy: () => void }) {
  const steps = [
    'Copy or download the icon.',
    'Select the folder in Finder and press ⌘I.',
    'Click the small folder icon at the top-left of the Info window.',
    'Press ⌘V. The folder takes the new icon immediately.',
  ]

  return (
    <Dialog
      title="Apply it in Finder"
      subtitle="Two reliable routes, neither needs dragging. If your browser blocks clipboard images, download the PNG and paste that."
      onClose={onClose}
      footer={
        <>
          <button type="button" className="btn btn-ghost" onClick={onClose}>
            Close
          </button>
          <button type="button" className="btn btn-primary" onClick={onCopy}>
            <CopyIcon className="size-4" />
            Copy icon
          </button>
        </>
      }
    >
      <ol className="space-y-3">
        {steps.map((step, index) => (
          <li key={step} className="flex gap-3">
            <span className="mt-[1px] flex size-[22px] shrink-0 items-center justify-center rounded-full bg-fill text-[11.5px] font-semibold text-ink-2">
              {index + 1}
            </span>
            <span className="text-[13px] leading-relaxed text-ink-2">{step}</span>
          </li>
        ))}
      </ol>

      <div className="mt-5 rounded-xl border border-hairline bg-raised p-3.5">
        <p className="flex items-center gap-2 text-[12.5px] font-semibold text-ink">
          <DragIcon className="size-4 text-ink-3" />
          Dragging instead
        </p>
        <p className="mt-1.5 text-[12px] leading-relaxed text-ink-3">
          Drag the <span className="font-medium text-ink-2">Drag to Finder</span> pill onto the small
          icon in the Info window. Finder accepts image drops there, but some browsers only let a
          drag leave for the desktop or a Finder window. If the drop does not take, use copy and
          paste.
        </p>
      </div>

      <p className="mt-4 flex items-start gap-2 text-[11.5px] leading-relaxed text-ink-3">
        <CheckIcon className="mt-[1px] size-3.5 shrink-0" />
        To go back to the default folder, select that small icon in the Info window and press Delete.
      </p>
    </Dialog>
  )
}

export function AboutDialog({ onClose }: { onClose: () => void }) {
  return (
    <Dialog
      title="Folder Studio"
      subtitle="Custom macOS Finder folder icons, drawn in your browser."
      onClose={onClose}
      wide
      footer={
        <button type="button" className="btn btn-secondary" onClick={onClose}>
          Done
        </button>
      }
    >
      <div className="space-y-4 text-[12.5px] leading-relaxed text-ink-2">
        <p>
          Pick a folder colour, place an image, symbol or generated mark on it, then export an icon
          macOS accepts. The preview and the downloads are rendered from the same vector scene, so
          what you see is exactly what you get.
        </p>

        <div>
          <h3 className="mb-1 text-[12px] font-semibold text-ink">Private by design</h3>
          <p>
            Nothing is uploaded. Images are decoded, composited and encoded locally; the project is
            remembered in this browser only. No account, no analytics, no watermark.
          </p>
        </div>

        <div>
          <h3 className="mb-1 text-[12px] font-semibold text-ink">What you get</h3>
          <ul className="list-disc space-y-1 pl-4">
            <li>1024 × 1024 PNG with a true alpha channel.</li>
            <li>
              A genuine <code className="rounded bg-fill px-1 py-0.5 font-mono text-[11px]">.icns</code>{' '}
              containing 16, 32, 64, 128, 256, 512 and 1024 px variants.
            </li>
            <li>Copy to the clipboard for a one-keystroke paste into Get Info.</li>
          </ul>
        </div>

        <div>
          <h3 className="mb-1 text-[12px] font-semibold text-ink">Shortcuts</h3>
          <ul className="space-y-1">
            <li className="flex justify-between gap-4">
              <span>Paste an image</span>
              <kbd className="font-sans text-[11.5px] text-ink-3">⌘V</kbd>
            </li>
            <li className="flex justify-between gap-4">
              <span>Nudge the subject</span>
              <kbd className="font-sans text-[11.5px] text-ink-3">Arrow keys</kbd>
            </li>
            <li className="flex justify-between gap-4">
              <span>Nudge further</span>
              <kbd className="font-sans text-[11.5px] text-ink-3">⇧ + Arrow keys</kbd>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="mb-1 text-[12px] font-semibold text-ink">Limits worth knowing</h3>
          <p>
            Subjects come from your own images or the built-in vector symbol and abstract-mark
            engine — there is no cloud image-generation service wired in, so subject creation works
            offline and never fails silently. Dragging into Finder depends on the browser handing a
            real file to macOS; copy and paste is the dependable route.
          </p>
        </div>
      </div>
    </Dialog>
  )
}

export function SymbolsDialog({
  onClose,
  onPick,
}: {
  onClose: () => void
  onPick: (symbolId: string) => void
}) {
  return (
    <Dialog
      title="Symbols"
      subtitle="Vector glyphs composed onto the folder. They take their ink from the folder colour."
      onClose={onClose}
      wide
    >
      <SymbolPicker onPick={onPick} onClose={onClose} />
    </Dialog>
  )
}

export function NewProjectDialog({
  onClose,
  onConfirm,
}: {
  onClose: () => void
  onConfirm: () => void
}) {
  return (
    <Dialog
      title="Start a new project?"
      subtitle="This clears the subject, folder colour, style and adjustments."
      onClose={onClose}
      footer={
        <>
          <button type="button" className="btn btn-ghost" onClick={onClose}>
            Cancel
          </button>
          <button type="button" className="btn btn-primary" onClick={onConfirm}>
            Start new
          </button>
        </>
      }
    >
      <p className="text-[12.5px] leading-relaxed text-ink-2">
        Your current icon has not been downloaded. Export a PNG or an ICNS first if you want to keep
        it.
      </p>
    </Dialog>
  )
}
