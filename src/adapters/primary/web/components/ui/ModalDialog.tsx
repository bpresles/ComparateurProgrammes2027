import { useRef, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { useModalDialog } from '../../hooks/useModalDialog'

export interface ModalDialogProps {
  children: ReactNode
  onClose: () => void
  labelledBy?: string
  label?: string
  panelClassName?: string
}

export function ModalDialog(props: ModalDialogProps) {
  if (typeof document === 'undefined') return null
  return <ModalDialogPortal {...props} />
}

function ModalDialogPortal({
  children,
  onClose,
  labelledBy,
  label,
  panelClassName,
}: ModalDialogProps) {
  const panelRef = useRef<HTMLDivElement>(null)
  useModalDialog({ panelRef, labelledBy, onClose })

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby={labelledBy}
      aria-label={labelledBy ? undefined : label}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div
        ref={panelRef}
        tabIndex={-1}
        className={`max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-line bg-surface p-5 shadow-xl focus:outline-none sm:p-6${
          panelClassName ? ` ${panelClassName}` : ''
        }`}
      >
        {children}
      </div>
    </div>,
    document.body,
  )
}
