import { useMemo, useState } from 'react'
import { SYMBOLS } from '../lib/symbols'
import { SymbolGlyph } from './SymbolGlyph'

export function SymbolPicker({
  onPick,
  onClose,
}: {
  onPick: (symbolId: string) => void
  onClose: () => void
}) {
  const [query, setQuery] = useState('')
  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase()
    if (!needle) return SYMBOLS
    return SYMBOLS.filter(
      (symbol) =>
        symbol.name.toLowerCase().includes(needle) ||
        symbol.keywords.some((keyword) => keyword.includes(needle)),
    )
  }, [query])

  return (
    <div>
      <input
        className="field mb-3"
        placeholder="Search symbols"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        autoFocus
        aria-label="Search symbols"
      />
      {filtered.length === 0 ? (
        <p className="py-6 text-center text-[12.5px] text-ink-3">
          No symbol matches “{query}”. Type it in the subject field and press Create — you will get a
          generated abstract mark.
        </p>
      ) : (
        <div className="grid max-h-[46vh] grid-cols-4 gap-2 overflow-y-auto pb-1 sm:grid-cols-5">
          {filtered.map((symbol) => (
            <button
              key={symbol.id}
              type="button"
              onClick={() => {
                onPick(symbol.id)
                onClose()
              }}
              className="group flex flex-col items-center gap-1.5 rounded-xl border border-hairline p-2.5 transition hover:border-hairline-strong hover:bg-fill"
            >
              <SymbolGlyph
                body={symbol.body}
                className="size-9 text-ink-2 transition group-hover:text-ink"
              />
              <span className="text-[10.5px] text-ink-3 group-hover:text-ink-2">{symbol.name}</span>
            </button>
          ))}
        </div>
      )}
      <p className="mt-3 text-[11.5px] leading-relaxed text-ink-3">
        Symbols are drawn as vectors, so they stay sharp at 1024 px and carry clean, transparent
        edges. They take their tint from the folder colour.
      </p>
    </div>
  )
}
