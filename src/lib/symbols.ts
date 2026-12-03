/**
 * A small, hand-built vector symbol set. Every glyph is drawn as line art in a
 * 200 × 200 box with round joins, then tinted to suit the folder it sits on.
 * Keeping these as vectors means subjects stay razor sharp at 1024 px and
 * always have clean, transparent edges.
 */
export type SymbolDef = {
  id: string
  name: string
  keywords: string[]
  body: string
}

export const SYMBOLS: SymbolDef[] = [
  {
    id: 'globe',
    name: 'Globe',
    keywords: ['globe', 'world', 'earth', 'planet', 'international', 'web'],
    body: '<circle cx="100" cy="100" r="62"/><ellipse cx="100" cy="100" rx="26" ry="62"/><path d="M44 78h112M44 122h112"/>',
  },
  {
    id: 'camera',
    name: 'Camera',
    keywords: ['camera', 'photo', 'photography', 'picture', 'shot', 'lens'],
    body: '<path d="M74 72 36 72h140v86H30Z" fill="none"/><path d="M74 72 84 56a8 8 0 0 1 7-4h18a8 8 0 0 1 7 4l10 16"/><rect x="30" y="72" width="140" height="86" rx="20"/><circle cx="100" cy="115" r="24"/><circle cx="140" cy="94" r="4" fill="currentColor" stroke="none"/>',
  },
  {
    id: 'mountain',
    name: 'Mountain',
    keywords: ['mountain', 'peak', 'nature', 'alps', 'landscape', 'hiking', 'outdoor'],
    body: '<path d="M30 148 74 70 108 128 126 100 170 148Z"/><circle cx="150" cy="58" r="13"/>',
  },
  {
    id: 'coffee',
    name: 'Coffee',
    keywords: ['coffee', 'cup', 'java', 'mug', 'tea', 'cafe', 'espresso', 'drink'],
    body: '<path d="M42 82h88v38a30 30 0 0 1-30 30H72a30 30 0 0 1-30-30V82Z"/><path d="M130 94h10a16 16 0 0 1 0 32h-10"/><path d="M64 58c7-8-7-14 0-22M88 58c7-8-7-14 0-22M112 58c7-8-7-14 0-22"/>',
  },
  {
    id: 'swift',
    name: 'Swift',
    keywords: ['swift', 'bird', 'swallow', 'ios', 'apple', 'developer'],
    body: '<path d="M46 132c14-30 40-48 74-50 12-1 22 1 30 6-10 2-18 8-22 16 10 0 18 4 24 12-14-4-26-2-34 6-10 10-24 16-40 16-12 0-22-2-32-6Z"/><path d="M84 112c14-4 30-2 44 6"/>',
  },
  {
    id: 'cat',
    name: 'Cat',
    keywords: ['cat', 'octocat', 'kitty', 'kitten', 'pet', 'github', 'animal'],
    body: '<path d="M50 98C50 84 55 72 64 64L58 34 90 47Q100 44 110 47L142 34 136 64C145 72 150 84 150 98 150 124 127 142 100 142 73 142 50 124 50 98Z"/><circle cx="82" cy="96" r="4.5" fill="currentColor" stroke="none"/><circle cx="118" cy="96" r="4.5" fill="currentColor" stroke="none"/><path d="M94 110h12l-6 8Z" fill="currentColor" stroke="none"/><path d="M44 104h16M44 114h16M156 104h-16M156 114h-16"/>',
  },
  {
    id: 'code',
    name: 'Code',
    keywords: ['code', 'coding', 'developer', 'programming', 'brackets', 'software'],
    body: '<path d="M70 62 30 100l40 38M130 62l40 38-40 38M114 44 86 156"/>',
  },
  {
    id: 'terminal',
    name: 'Terminal',
    keywords: ['terminal', 'shell', 'console', 'cli', 'command', 'bash'],
    body: '<rect x="24" y="46" width="152" height="108" rx="18"/><path d="M56 84l20 18-20 18M100 122h36"/>',
  },
  {
    id: 'leaf',
    name: 'Leaf',
    keywords: ['leaf', 'nature', 'plant', 'eco', 'green', 'botanical'],
    body: '<path d="M158 42C150 122 108 158 42 158 42 92 82 42 158 42Z"/><path d="M42 158C66 122 100 88 142 64"/>',
  },
  {
    id: 'rocket',
    name: 'Rocket',
    keywords: ['rocket', 'launch', 'startup', 'space', 'ship', 'fast'],
    body: '<path d="M100 34C126 50 142 78 142 110v18l-22 18H80l-22-18v-18C58 78 74 50 100 34Z"/><circle cx="100" cy="86" r="15"/><path d="M58 110 34 150l28-4M142 110l24 40-28-4"/><path d="M88 158c2 8 12 8 12 8s10 0 12-8"/>',
  },
  {
    id: 'music',
    name: 'Music',
    keywords: ['music', 'note', 'song', 'audio', 'sound', 'melody'],
    body: '<path d="M78 146V56l64-14v88"/><circle cx="60" cy="146" r="18"/><circle cx="142" cy="130" r="18"/>',
  },
  {
    id: 'heart',
    name: 'Heart',
    keywords: ['heart', 'love', 'favourite', 'favorite', 'like'],
    body: '<path d="M100 162C100 162 34 124 34 82c0-18 14-32 32-32 14 0 26 8 34 21 8-13 20-21 34-21 18 0 32 14 32 32 0 42-66 80-66 80Z"/>',
  },
  {
    id: 'star',
    name: 'Star',
    keywords: ['star', 'favourite', 'favorite', 'rating', 'bookmark'],
    body: '<path d="M100 36 115.9 80.2 162.8 81.6 125.7 110.3 138.8 155.4 100 129 61.2 155.4 74.3 110.3 37.2 81.6 84.1 80.2Z"/>',
  },
  {
    id: 'planet',
    name: 'Planet',
    keywords: ['planet', 'saturn', 'space', 'orbit', 'cosmos', 'universe'],
    body: '<circle cx="100" cy="100" r="50"/><ellipse cx="100" cy="100" rx="84" ry="24" transform="rotate(-22 100 100)"/>',
  },
  {
    id: 'cloud',
    name: 'Cloud',
    keywords: ['cloud', 'weather', 'storage', 'sky', 'rain', 'icloud'],
    body: '<path d="M64 150c-16 0-28-12-28-27 0-15 12-27 27-28 3-19 19-33 39-33 21 0 38 15 40 35 12 2 22 13 22 26 0 15-12 27-28 27Z"/>',
  },
  {
    id: 'palette',
    name: 'Palette',
    keywords: ['palette', 'art', 'design', 'paint', 'colour', 'color', 'creative'],
    body: '<path d="M100 34a66 66 0 0 0 0 132c13 0 20-9 20-19 0-8-6-13-6-21 0-10 8-17 21-17h10a21 21 0 0 0 21-21c0-30-30-54-66-54Z"/><circle cx="76" cy="78" r="6" fill="currentColor" stroke="none"/><circle cx="112" cy="66" r="6" fill="currentColor" stroke="none"/><circle cx="64" cy="112" r="6" fill="currentColor" stroke="none"/><circle cx="94" cy="124" r="6" fill="currentColor" stroke="none"/>',
  },
  {
    id: 'gamepad',
    name: 'Gamepad',
    keywords: ['game', 'gamepad', 'controller', 'play', 'gaming', 'fun'],
    body: '<rect x="24" y="66" width="152" height="76" rx="38"/><path d="M64 92v28M50 106h28"/><circle cx="134" cy="100" r="6" fill="currentColor" stroke="none"/><circle cx="150" cy="118" r="6" fill="currentColor" stroke="none"/>',
  },
  {
    id: 'headphones',
    name: 'Headphones',
    keywords: ['headphones', 'headset', 'listen', 'podcast', 'audio', 'music'],
    body: '<path d="M42 124V98a58 58 0 0 1 116 0v26"/><rect x="28" y="116" width="28" height="54" rx="14"/><rect x="144" y="116" width="28" height="54" rx="14"/>',
  },
  {
    id: 'plane',
    name: 'Plane',
    keywords: ['plane', 'travel', 'flight', 'trip', 'airplane', 'holiday'],
    body: '<path d="M164 44 36 106l48 16 12 38 20-26 32 10-4-100Z"/><path d="M84 122 164 44"/>',
  },
  {
    id: 'atom',
    name: 'Atom',
    keywords: ['atom', 'science', 'physics', 'react', 'nuclear', 'lab'],
    body: '<circle cx="100" cy="100" r="10" fill="currentColor" stroke="none"/><ellipse cx="100" cy="100" rx="78" ry="30"/><ellipse cx="100" cy="100" rx="78" ry="30" transform="rotate(60 100 100)"/><ellipse cx="100" cy="100" rx="78" ry="30" transform="rotate(-60 100 100)"/>',
  },
  {
    id: 'flask',
    name: 'Flask',
    keywords: ['flask', 'lab', 'chemistry', 'science', 'experiment', 'test'],
    body: '<path d="M78 34h44M86 34v54L48 152a10 10 0 0 0 9 14h86a10 10 0 0 0 9-14l-38-64V34"/><path d="M66 122h68"/>',
  },
  {
    id: 'book',
    name: 'Book',
    keywords: ['book', 'read', 'library', 'study', 'notes', 'documentation'],
    body: '<path d="M100 62C86 50 66 46 40 48v104c26-2 46 2 60 14 14-12 34-16 60-14V48c-26-2-46 2-60 14Z"/><path d="M100 62v104"/>',
  },
  {
    id: 'shield',
    name: 'Shield',
    keywords: ['shield', 'security', 'safe', 'privacy', 'protect', 'verified'],
    body: '<path d="M100 30l56 20v44c0 38-24 62-56 76-32-14-56-38-56-76V50Z"/><path d="M78 100l16 16 30-32"/>',
  },
  {
    id: 'bolt',
    name: 'Bolt',
    keywords: ['bolt', 'lightning', 'fast', 'power', 'energy', 'zap'],
    body: '<path d="M112 26 56 112h36l-8 62 56-86h-36Z"/>',
  },
  {
    id: 'flower',
    name: 'Flower',
    keywords: ['flower', 'bloom', 'nature', 'garden', 'petal', 'spring'],
    body: '<ellipse cx="100" cy="60" rx="15" ry="24"/><ellipse cx="100" cy="60" rx="15" ry="24" transform="rotate(72 100 100)"/><ellipse cx="100" cy="60" rx="15" ry="24" transform="rotate(144 100 100)"/><ellipse cx="100" cy="60" rx="15" ry="24" transform="rotate(216 100 100)"/><ellipse cx="100" cy="60" rx="15" ry="24" transform="rotate(288 100 100)"/><circle cx="100" cy="100" r="15"/>',
  },
  {
    id: 'moon',
    name: 'Moon',
    keywords: ['moon', 'night', 'crescent', 'sleep', 'dark', 'lunar'],
    body: '<path d="M124 30a70 70 0 1 0 0 140 62 62 0 0 1 0-140Z"/>',
  },
  {
    id: 'gear',
    name: 'Gear',
    keywords: ['gear', 'settings', 'preferences', 'config', 'tools', 'system'],
    body: '<circle cx="100" cy="100" r="44"/><circle cx="100" cy="100" r="16"/><path d="M100 40V26M100 174v-14M40 100H26M174 100h-14M57 57 47 47M143 143l10 10M143 57l10-10M57 143l-10 10"/>',
  },
  {
    id: 'sparkle',
    name: 'Sparkle',
    keywords: ['sparkle', 'shine', 'magic', 'ai', 'new', 'star'],
    body: '<path d="M88 40c0 26-14 40-40 40 26 0 40 14 40 40 0-26 14-40 40-40-26 0-40-14-40-40Z"/><path d="M144 108c0 16-9 25-25 25 16 0 25 9 25 25 0-16 9-25 25-25-16 0-25-9-25-25Z"/>',
  },
  {
    id: 'cube',
    name: 'Cube',
    keywords: ['cube', 'box', 'package', '3d', 'block', 'build'],
    body: '<path d="M100 30 40 64v72l60 34 60-34V64l-60-34Z"/><path d="M40 64l60 34 60-34M100 98v72"/>',
  },
  {
    id: 'chart',
    name: 'Chart',
    keywords: ['chart', 'graph', 'analytics', 'stats', 'data', 'report'],
    body: '<path d="M34 166h132"/><rect x="52" y="106" width="24" height="60" rx="4"/><rect x="88" y="76" width="24" height="90" rx="4"/><rect x="124" y="120" width="24" height="46" rx="4"/>',
  },
  {
    id: 'wave',
    name: 'Wave',
    keywords: ['wave', 'water', 'sea', 'ocean', 'sound', 'surf'],
    body: '<path d="M28 82c14-16 30-16 44 0s30 16 44 0 30-16 44 0M28 118c14-16 30-16 44 0s30 16 44 0 30-16 44 0"/>',
  },
]

const SYMBOL_BY_ID = new Map(SYMBOLS.map((symbol) => [symbol.id, symbol]))

export function getSymbol(id: string): SymbolDef | undefined {
  return SYMBOL_BY_ID.get(id)
}

/** Wraps a glyph body in a complete, standalone SVG document. */
export function symbolMarkup(body: string, ink: string): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="512" height="512"><g color="${ink}" fill="none" stroke="currentColor" stroke-width="11" stroke-linecap="round" stroke-linejoin="round">${body}</g></svg>`
}

const STOP_WORDS = new Set([
  'a',
  'an',
  'the',
  'of',
  'for',
  'and',
  'or',
  'to',
  'with',
  'my',
  'me',
  'some',
  'simple',
  'logo',
  'icon',
  'symbol',
  'please',
  'make',
  'create',
  'generate',
  'custom',
  'design',
  'style',
  'picture',
  'image',
])

function words(input: string): string[] {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((word) => word.length > 1)
}

/** Scores every symbol against a free-form description; best match wins. */
export function matchSymbol(description: string): SymbolDef | null {
  const tokens = words(description).filter((word) => !STOP_WORDS.has(word))
  if (tokens.length === 0) return null
  let best: { symbol: SymbolDef; score: number } | null = null

  for (const symbol of SYMBOLS) {
    let score = 0
    for (const token of tokens) {
      for (const keyword of symbol.keywords) {
        const shorter = Math.min(token.length, keyword.length)
        if (token === keyword) {
          score += 6
        } else if (shorter >= 5 && (keyword.startsWith(token) || token.startsWith(keyword))) {
          // "mountaineer" may mean mountain; "starter" must not become star.
          score += 3
        } else if (token.length >= 5 && keyword.includes(token)) {
          score += 1.5
        }
      }
      if (symbol.name.toLowerCase() === token) score += 8
    }
    if (score > 0 && (!best || score > best.score)) best = { symbol, score }
  }

  return best && best.score >= 3 ? best.symbol : null
}
