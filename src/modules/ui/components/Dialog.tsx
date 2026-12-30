import { useEffect, useId, useRef, type ReactNode } from 'react'
import { IconButton } from './basics'

export function Dialog({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  useEffect(() => {
    const dialog = ref.current!
    if (!dialog.open) dialog.showModal()
    return () => dialog.close()
  }, [])
  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onCancel={(e) => {
        e.preventDefault()
        onClose()
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className="dialog-body">
        <div className="flex items-center justify-between gap-2">
          <h2 id={titleId} className="text-2xl font-bold">{title}</h2>
          <IconButton icon="close" label="Zamknij" onClick={onClose} />
        </div>
        {children}
      </div>
    </dialog>
  )
}
