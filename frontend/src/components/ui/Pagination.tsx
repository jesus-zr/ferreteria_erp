import { ChevronLeft, ChevronRight } from 'lucide-react'

import { Button } from '@/components/ui/Button'

interface PaginationProps {
  onPageChange: (page: number) => void
  page: number
  totalItems: number
  totalPages: number
}

export function Pagination({
  onPageChange,
  page,
  totalItems,
  totalPages,
}: PaginationProps) {
  if (totalPages <= 1) return null

  return (
    <nav
      aria-label="Paginación"
      className="border-default flex flex-col gap-3 border-t px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5"
    >
      <p className="text-secondary text-sm">
        Página <span className="text-primary font-semibold">{page}</span> de{' '}
        <span className="text-primary font-semibold">{totalPages}</span> ·{' '}
        {totalItems} registros
      </p>
      <div className="flex gap-2">
        <Button
          variant="secondary"
          onClick={() => onPageChange(page - 1)}
          disabled={page <= 1}
          className="flex-1 px-3 sm:flex-none"
        >
          <ChevronLeft aria-hidden="true" className="size-4" />
          Anterior
        </Button>
        <Button
          variant="secondary"
          onClick={() => onPageChange(page + 1)}
          disabled={page >= totalPages}
          className="flex-1 px-3 sm:flex-none"
        >
          Siguiente
          <ChevronRight aria-hidden="true" className="size-4" />
        </Button>
      </div>
    </nav>
  )
}
