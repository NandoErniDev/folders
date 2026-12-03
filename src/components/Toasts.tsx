import type { Toast } from '../hooks/useToasts'
import { CheckIcon, CloseIcon, InfoIcon } from './icons'

export function Toasts({ toasts, onDismiss }: { toasts: Toast[]; onDismiss: (id: number) => void }) {
  return (
    <div
      className="pointer-events-none fixed inset-x-0 bottom-4 z-[60] flex flex-col items-center gap-2 px-4"
      role="status"
      aria-live="polite"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className="pointer-events-auto flex w-full max-w-[420px] items-start gap-2.5 rounded-[14px] bg-[#1c1c1e]/95 px-3.5 py-2.5 text-[12.5px] leading-relaxed text-white shadow-[0_18px_40px_-18px_rgba(0,0,0,0.7)] backdrop-blur-md animate-toast-in"
        >
          <span
            className={[
              'mt-[1px] flex size-[18px] shrink-0 items-center justify-center rounded-full',
              toast.tone === 'error'
                ? 'bg-[#ff453a]'
                : toast.tone === 'success'
                  ? 'bg-[#30d158]'
                  : 'bg-white/20',
            ].join(' ')}
          >
            {toast.tone === 'error' ? (
              <CloseIcon className="size-3 text-white" strokeWidth={2.6} />
            ) : toast.tone === 'success' ? (
              <CheckIcon className="size-3 text-[#0b1a0f]" strokeWidth={2.8} />
            ) : (
              <InfoIcon className="size-3 text-white" strokeWidth={2.2} />
            )}
          </span>
          <p className="flex-1">{toast.message}</p>
          <button
            type="button"
            onClick={() => onDismiss(toast.id)}
            className="-mr-1 -mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full text-white/55 transition hover:bg-white/10 hover:text-white"
            aria-label="Dismiss notification"
          >
            <CloseIcon className="size-3" strokeWidth={2.4} />
          </button>
        </div>
      ))}
    </div>
  )
}
