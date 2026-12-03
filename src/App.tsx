import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { TopBar } from './components/TopBar'
import { Stage, StageFooter } from './components/Stage'
import { Inspector } from './components/Inspector'
import { AboutDialog, ApplyDialog, NewProjectDialog, SymbolsDialog } from './components/Dialogs'
import { Toasts } from './components/Toasts'
import { useTheme } from './hooks/useTheme'
import { useToasts } from './hooks/useToasts'
import { useProjectState } from './hooks/useProjectState'
import { FOLDER_COLORS } from './lib/folder'
import { resolveDescription, subjectHref } from './lib/subject'
import { getSymbol } from './lib/symbols'
import {
  ImageImportError,
  imageFromDataTransfer,
  importImageFile,
  isImageFile,
  removeFlatBackground,
} from './lib/image'
import {
  blobToDataUrl,
  buildDragPayload,
  copyPngToClipboard,
  downloadBlob,
  renderIcns,
  renderPng,
} from './lib/export'

type DialogKind = 'apply' | 'about' | 'symbols' | 'new' | null
type Busy = 'png' | 'icns' | 'copy' | 'import' | 'cutout' | null

const DROP_ERROR = 'That drop was not an image. Try PNG, JPEG, WebP or SVG.'

export default function App() {
  const { theme, toggleTheme } = useTheme()
  const { toasts, push, dismiss } = useToasts()
  const project = useProjectState()
  const { project: current, palette, setSubject, patchAdjust, resetAdjust, setColor, setStyle, resetAll } =
    project

  const svgRef = useRef<SVGSVGElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [dialog, setDialog] = useState<DialogKind>(null)
  const [busy, setBusy] = useState<Busy>(null)
  const [assets, setAssets] = useState<{ blob: Blob; url: string } | null>(null)
  const [preparing, setPreparing] = useState(true)
  const persistWarned = useRef(false)

  const href = useMemo(
    () => (current.subject ? subjectHref(current.subject, palette.ink) : null),
    [current.subject, palette.ink],
  )

  const signature = useMemo(
    () =>
      JSON.stringify({
        color: current.color,
        style: current.style,
        adjust: current.adjust,
        subject: current.subject
          ? {
              kind: current.subject.kind,
              name: current.subject.name,
              size: current.subject.kind === 'image' ? current.subject.src.length : 0,
              revision: project.subjectRevision,
            }
          : null,
      }),
    [current, project.subjectRevision],
  )

  // Keep a rendered PNG on hand so dragging can hand Finder real bytes
  // synchronously, as the drag-and-drop API requires.
  useEffect(() => {
    const svg = svgRef.current
    if (!svg) return
    let cancelled = false
    setPreparing(true)
    const timer = window.setTimeout(async () => {
      try {
        const blob = await renderPng(svg, 1024)
        const url = await blobToDataUrl(blob)
        if (!cancelled) setAssets({ blob, url })
      } catch {
        if (!cancelled) setAssets(null)
      } finally {
        if (!cancelled) setPreparing(false)
      }
    }, 220)
    return () => {
      cancelled = true
      window.clearTimeout(timer)
    }
  }, [signature])

  useEffect(() => {
    if (!project.canPersist && !persistWarned.current) {
      persistWarned.current = true
      push('This project is too large to remember locally. It stays put while this tab is open.')
    }
  }, [project.canPersist, push])

  const acceptFiles = useCallback(
    async (files: File[]) => {
      const file = files.find(isImageFile)
      if (!file) {
        push('That is not an image file. Try PNG, JPEG, WebP or SVG.', 'error')
        return
      }
      setBusy('import')
      try {
        const imported = await importImageFile(file)
        // Replacing a subject keeps the layout the user already dialled in.
        setSubject(
          {
            kind: 'image',
            src: imported.src,
            aspect: imported.aspect,
            name: imported.name,
          },
          Boolean(current.subject),
        )
        push(`Placed “${imported.name}” on the folder.`, 'success')
      } catch (error) {
        push(
          error instanceof ImageImportError || error instanceof Error
            ? error.message
            : 'That image could not be added.',
          'error',
        )
      } finally {
        setBusy(null)
      }
    },
    [current.subject, push, setSubject],
  )

  const openPicker = useCallback(() => fileInputRef.current?.click(), [])

  const handlePasteFromClipboard = useCallback(async () => {
    if (!navigator.clipboard?.read) {
      push('This browser does not expose the clipboard. Press ⌘V instead.', 'error')
      return
    }
    try {
      const items = await navigator.clipboard.read()
      for (const item of items) {
        const type = item.types.find((candidate) => candidate.startsWith('image/'))
        if (!type) continue
        const blob = await item.getType(type)
        await acceptFiles([new File([blob], 'pasted-image', { type })])
        return
      }
      push('No image on the clipboard yet. Copy one, then try again.', 'error')
    } catch {
      push('Clipboard access was blocked. Copy an image and press ⌘V instead.', 'error')
    }
  }, [acceptFiles, push])

  useEffect(() => {
    function onPaste(event: ClipboardEvent) {
      const target = event.target as HTMLElement | null
      if (
        target &&
        (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)
      ) {
        return
      }
      const file = imageFromDataTransfer(event.clipboardData)
      if (file) {
        event.preventDefault()
        void acceptFiles([file])
      }
    }
    window.addEventListener('paste', onPaste)
    return () => window.removeEventListener('paste', onPaste)
  }, [acceptFiles])

  useEffect(() => {
    function onDragOver(event: DragEvent) {
      if (event.dataTransfer?.types.includes('Files')) event.preventDefault()
    }
    function onDrop(event: DragEvent) {
      if (!event.dataTransfer?.types.includes('Files')) return
      // The stage handles drops that land on the folder; anywhere else the
      // window takes them, so "drop an image anywhere" stays true.
      if (event.defaultPrevented) return
      event.preventDefault()
      const files = Array.from(event.dataTransfer.files).filter(isImageFile)
      if (files.length > 0) void acceptFiles(files)
      else push(DROP_ERROR, 'error')
    }
    window.addEventListener('dragover', onDragOver)
    window.addEventListener('drop', onDrop)
    return () => {
      window.removeEventListener('dragover', onDragOver)
      window.removeEventListener('drop', onDrop)
    }
  }, [acceptFiles, push])

  const handleDescribe = useCallback(
    (text: string) => {
      const resolution = resolveDescription(text)
      setSubject(resolution.subject)
      if (resolution.matched === 'symbol') {
        push(`Placed the ${resolution.subject.name} symbol.`, 'success')
      } else {
        push(`Drew an abstract mark from “${resolution.subject.name}”.`, 'success')
      }
    },
    [push, setSubject],
  )

  const handlePickSymbol = useCallback(
    (symbolId: string) => {
      const symbol = getSymbol(symbolId)
      if (!symbol) return
      setSubject({ kind: 'symbol', symbolId, aspect: 1, name: symbol.name })
      push(`Placed the ${symbol.name} symbol.`, 'success')
    },
    [push, setSubject],
  )

  const handleRemove = useCallback(() => {
    setSubject(null)
    push('Subject removed. Pick another image or symbol whenever you like.')
  }, [push, setSubject])

  const handleCutout = useCallback(async () => {
    const subject = current.subject
    if (!subject || subject.kind !== 'image') return
    setBusy('cutout')
    try {
      const result = await removeFlatBackground(subject.src)
      if (!result) {
        push('No flat background was found to remove. The image is unchanged.', 'error')
        return
      }
      setSubject(
        { kind: 'image', src: result.src, aspect: result.aspect, name: subject.name },
        true,
      )
      push('Flat background removed. Transparency is preserved in the export.', 'success')
    } catch {
      push('The background could not be removed from that image.', 'error')
    } finally {
      setBusy(null)
    }
  }, [current.subject, push, setSubject])

  const handleDownload = useCallback(
    async (kind: 'png' | 'icns') => {
      const svg = svgRef.current
      if (!svg) return
      setBusy(kind)
      try {
        if (kind === 'png') {
          const blob = await renderPng(svg, 1024)
          downloadBlob(blob, 'FolderIcon.png')
          push('PNG downloaded — 1024 × 1024 with transparency.', 'success')
        } else {
          const blob = await renderIcns(svg)
          downloadBlob(blob, 'FolderIcon.icns')
          push('ICNS downloaded — every macOS size from 16 to 1024 px.', 'success')
        }
      } catch {
        push('The icon could not be generated in this browser. Try the PNG export.', 'error')
      } finally {
        setBusy(null)
      }
    },
    [push],
  )

  const handleCopy = useCallback(() => {
    const svg = svgRef.current
    if (!svg) return
    setBusy('copy')
    // Safari only permits a clipboard write inside the click gesture, so the
    // ClipboardItem is created now and given a promise for the finished PNG.
    const png = renderPng(svg, 1024)
    void png.catch(() => {})
    void copyPngToClipboard(png)
      .then(() => push('Copied. In Finder press ⌘I, click the small icon, then ⌘V.', 'success'))
      .catch((error: unknown) =>
        push(
          error instanceof Error
            ? error.message
            : 'This browser could not copy the image. Download the PNG instead.',
          'error',
        ),
      )
      .finally(() => setBusy(null))
  }, [push])

  const handleDragStart = useCallback(
    (event: React.DragEvent<HTMLDivElement>) => {
      if (!assets) {
        event.preventDefault()
        push('The icon is still rendering — try again in a moment.')
        return
      }
      buildDragPayload(event.nativeEvent, assets.blob, assets.url)
      push('Drop it on the small folder icon in Finder’s Get Info window.')
    },
    [assets, push],
  )

  const handleNew = useCallback(() => {
    resetAll()
    push('Started a new project.', 'success')
  }, [push, resetAll])

  const requestNew = useCallback(() => {
    if (current.subject) setDialog('new')
    else handleNew()
  }, [current.subject, handleNew])

  const closeDialog = useCallback(() => setDialog(null), [])
  const colorLabel =
    FOLDER_COLORS.find((entry) => entry.hex.toUpperCase() === current.color.toUpperCase())?.name ??
    'custom'
  const title = current.subject
    ? `A ${colorLabel} macOS folder with ${current.subject.name} on it`
    : `A ${colorLabel} macOS folder`

  return (
    <div className="flex min-h-dvh flex-col">
      <TopBar
        palette={palette}
        theme={theme}
        onToggleTheme={toggleTheme}
        onNew={requestNew}
        onAbout={() => setDialog('about')}
      />

      <main className="mx-auto w-full max-w-[1360px] flex-1 px-4 pb-10 pt-4 sm:px-6 sm:pt-6 lg:px-8">
        <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_400px] lg:gap-5 xl:grid-cols-[minmax(0,1fr)_420px]">
          <section className="panel overflow-hidden">
            <div className="flex items-center justify-between px-4 pb-1 pt-3 text-[11.5px] text-ink-3">
              <span className="flex items-center gap-1.5">
                <span className="size-[6px] rounded-full bg-[#30d158]" aria-hidden="true" />
                Live preview
              </span>
              <span className="font-mono text-[11px] tabular-nums">1024 × 1024 · PNG / ICNS</span>
            </div>

            <Stage
              svgRef={svgRef}
              palette={palette}
              subject={current.subject}
              href={href}
              adjust={current.adjust}
              title={title}
              onAdjust={patchAdjust}
              onFiles={(files) => void acceptFiles(files)}
              onUnsupportedDrop={() => push(DROP_ERROR, 'error')}
              onOpenPicker={openPicker}
              onShowApply={() => setDialog('apply')}
            />

            <StageFooter
              hasSubject={Boolean(current.subject)}
              busy={busy}
              ready={Boolean(assets) && !preparing}
              thumb={assets?.url ?? null}
              onReset={() => {
                resetAdjust()
                push('Adjustments reset.')
              }}
              onShowApply={() => setDialog('apply')}
              onCopy={() => void handleCopy()}
              onPng={() => void handleDownload('png')}
              onIcns={() => void handleDownload('icns')}
              onDragStart={handleDragStart}
            />
          </section>

          <aside aria-label="Icon settings">
            <Inspector
              subject={current.subject}
              thumb={href}
              adjust={current.adjust}
              color={current.color}
              style={current.style}
              paletteOf={project.paletteOf}
              busy={busy}
              onOpenPicker={openPicker}
              onPaste={() => void handlePasteFromClipboard()}
              onRemove={handleRemove}
              onDescribe={handleDescribe}
              onAdjust={patchAdjust}
              onResetAdjust={() => {
                resetAdjust()
                push('Adjustments reset.')
              }}
              onColor={setColor}
              onStyle={setStyle}
              onCutout={() => void handleCutout()}
              onOpenSymbols={() => setDialog('symbols')}
            />
          </aside>
        </div>

        <p className="mx-auto mt-6 max-w-[680px] text-center text-[11.5px] leading-relaxed text-ink-3">
          Everything runs in your browser: no uploads, no account, no watermark. Exports use the
          same vector scene as the preview, so the icon you apply is the icon you see.
        </p>
      </main>

      <input
        ref={fileInputRef}
        type="file"
        aria-label="Upload an image for the folder"
        accept="image/png,image/jpeg,image/webp,image/gif,image/avif,image/svg+xml,image/bmp"
        className="sr-only"
        onChange={(event) => {
          const files = Array.from(event.target.files ?? [])
          event.target.value = ''
          if (files.length > 0) void acceptFiles(files)
        }}
      />

      {dialog === 'apply' ? (
        <ApplyDialog onClose={closeDialog} onCopy={() => void handleCopy()} />
      ) : null}
      {dialog === 'about' ? <AboutDialog onClose={closeDialog} /> : null}
      {dialog === 'symbols' ? (
        <SymbolsDialog onClose={closeDialog} onPick={handlePickSymbol} />
      ) : null}
      {dialog === 'new' ? (
        <NewProjectDialog
          onClose={closeDialog}
          onConfirm={() => {
            handleNew()
            setDialog(null)
          }}
        />
      ) : null}

      <Toasts toasts={toasts} onDismiss={dismiss} />
    </div>
  )
}
