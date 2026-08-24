import { AlertTriangle } from 'lucide-react'

import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'

interface ConfirmDialogProps {
  confirmLabel: string
  description: string
  isLoading?: boolean
  isOpen: boolean
  onClose: () => void
  onConfirm: () => void
  title: string
  variant?: 'danger' | 'primary'
}

export function ConfirmDialog({
  confirmLabel,
  description,
  isLoading = false,
  isOpen,
  onClose,
  onConfirm,
  title,
  variant = 'danger',
}: ConfirmDialogProps) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} size="sm" title={title}>
      <div className="p-5 sm:p-6">
        <div className="flex gap-3">
          <span className="bg-warning-bg text-warning flex size-10 shrink-0 items-center justify-center rounded-full">
            <AlertTriangle aria-hidden="true" className="size-5" />
          </span>
          <p className="text-secondary text-sm leading-6">{description}</p>
        </div>
        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Button variant="secondary" onClick={onClose} disabled={isLoading}>
            Cancelar
          </Button>
          <Button variant={variant} onClick={onConfirm} isLoading={isLoading}>
            {confirmLabel}
          </Button>
        </div>
      </div>
    </Modal>
  )
}
