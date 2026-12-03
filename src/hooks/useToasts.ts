import { useCallback, useRef, useState } from 'react'

export type ToastTone = 'info' | 'success' | 'error'

export type Toast = {
  id: number
  message: string
  tone: ToastTone
}

export function useToasts() {
  const [toasts, setToasts] = useState<Toast[]>([])
  const counter = useRef(0)

  const dismiss = useCallback((id: number) => {
    setToasts((current) => current.filter((toast) => toast.id !== id))
  }, [])

  const push = useCallback(
    (message: string, tone: ToastTone = 'info') => {
      counter.current += 1
      const id = counter.current
      setToasts((current) => [...current.slice(-2), { id, message, tone }])
      window.setTimeout(() => dismiss(id), tone === 'error' ? 7000 : 4600)
    },
    [dismiss],
  )

  return { toasts, push, dismiss }
}
