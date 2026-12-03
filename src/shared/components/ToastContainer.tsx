import { useEffect } from 'react'
import { useAppStore } from '../store/useAppStore'

export default function ToastContainer() {
  const toast = useAppStore((state) => state.toast)
  const dismissToast = useAppStore((state) => state.dismissToast)

  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(dismissToast, 3200)
    return () => clearTimeout(timer)
  }, [toast, dismissToast])

  if (!toast) return null

  return (
    <div className={`toast toast-${toast.type}`} key={toast.id} role="status">
      <span>{toast.text}</span>
      <button type="button" className="toast-close" onClick={dismissToast} aria-label="Закрити">
        ✕
      </button>
    </div>
  )
}