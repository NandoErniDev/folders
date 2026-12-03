import { abstractMarkBody } from './procedural'
import { getSymbol, matchSymbol, symbolMarkup } from './symbols'

export type Subject =
  | { kind: 'image'; src: string; aspect: number; name: string }
  | { kind: 'symbol'; symbolId: string; aspect: number; name: string }
  | { kind: 'abstract'; seed: string; aspect: number; name: string }

export function generatedBody(subject: Subject): string | null {
  if (subject.kind === 'symbol') {
    const symbol = getSymbol(subject.symbolId)
    return symbol ? symbol.body : null
  }
  if (subject.kind === 'abstract') return abstractMarkBody(subject.seed)
  return null
}

/** The data URL used by the <image> element in preview and export alike. */
export function subjectHref(subject: Subject, ink: string): string | null {
  if (subject.kind === 'image') return subject.src
  const body = generatedBody(subject)
  if (!body) return null
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(symbolMarkup(body, ink))}`
}

export type SubjectResolution = {
  subject: Subject
  matched: 'symbol' | 'abstract'
}

/** Resolves a free-form description into a concrete subject. */
export function resolveDescription(description: string): SubjectResolution {
  const trimmed = description.trim()
  const symbol = matchSymbol(trimmed)
  if (symbol) {
    return {
      subject: { kind: 'symbol', symbolId: symbol.id, aspect: 1, name: symbol.name },
      matched: 'symbol',
    }
  }
  const seed = trimmed.length > 0 ? trimmed : 'Abstract mark'
  return {
    subject: { kind: 'abstract', seed, aspect: 1, name: seed },
    matched: 'abstract',
  }
}
