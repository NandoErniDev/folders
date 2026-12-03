type SymbolGlyphProps = {
  body: string
  className?: string
  ink?: string
}

/**
 * Symbol bodies are static strings authored in this project (never user input),
 * so injecting them keeps the grid crisp without a data URL per glyph.
 */
export function SymbolGlyph({ body, className, ink }: SymbolGlyphProps) {
  const color = ink ? ` color="${ink}"` : ''
  return (
    <svg
      viewBox="0 0 200 200"
      className={className}
      aria-hidden="true"
      focusable="false"
      dangerouslySetInnerHTML={{
        __html: `<g${color} fill="none" stroke="currentColor" stroke-width="11" stroke-linecap="round" stroke-linejoin="round">${body}</g>`,
      }}
    />
  )
}
