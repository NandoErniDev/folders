import type { Palette } from '../lib/folder'
import type { Theme } from '../hooks/useTheme'
import { InfoIcon, MoonIcon, SunIcon } from './icons'

export function TopBar({
  palette,
  theme,
  onToggleTheme,
  onNew,
  onAbout,
}: {
  palette: Palette
  theme: Theme
  onToggleTheme: () => void
  onNew: () => void
  onAbout: () => void
}) {
  return (
    <header className="glass-bar sticky top-0 z-30">
      <div className="mx-auto flex h-[58px] max-w-[1360px] items-center gap-3 px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-2.5">
          <svg viewBox="0 0 64 52" className="h-7 w-9" aria-hidden="true">
            <path
              d="M3 13a6 6 0 0 1 6-6h15l4 5h29a4 4 0 0 1 4 4v26a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V13Z"
              fill={palette.backBottom}
            />
            <path
              d="M3 21a5 5 0 0 1 5-5h48a5 5 0 0 1 5 5v25a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5V21Z"
              fill={palette.frontMid}
            />
            <path d="M3 21a5 5 0 0 1 5-5h48a5 5 0 0 1 5 5v3H3v-3Z" fill="#FFFFFF" fillOpacity="0.18" />
            <path
              d="M8.5 33.5h47"
              stroke="#FFFFFF"
              strokeOpacity="0.28"
              strokeWidth="1"
              strokeLinecap="round"
            />
          </svg>
          <div className="leading-tight">
            <h1 className="text-[14px] font-semibold tracking-[-0.015em] text-ink">Folder Studio</h1>
            <p className="hidden text-[11px] text-ink-3 sm:block">Custom macOS folder icons</p>
          </div>
        </div>

        <div className="ml-auto flex items-center gap-0.5">
          <button type="button" className="btn btn-ghost h-8 px-2.5 sm:px-3" onClick={onNew}>
            New
          </button>
          <button
            type="button"
            className="icon-btn"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light appearance' : 'Switch to dark appearance'}
            title={theme === 'dark' ? 'Light appearance' : 'Dark appearance'}
          >
            {theme === 'dark' ? <SunIcon className="size-[17px]" /> : <MoonIcon className="size-[17px]" />}
          </button>
          <button type="button" className="btn btn-ghost h-8 px-2.5 sm:px-3" onClick={onAbout}>
            <InfoIcon className="size-4" />
            <span className="hidden sm:inline">About</span>
          </button>
        </div>
      </div>
    </header>
  )
}
