import { Search, X } from 'lucide-react'
import { useId } from 'react'
import type { ChangeEvent } from 'react'

import { Input } from '@/components/ui/Input'

interface SearchInputProps {
  label: string
  onChange: (value: string) => void
  placeholder?: string
  value: string
}

export function SearchInput({
  label,
  onChange,
  placeholder = 'Buscar…',
  value,
}: SearchInputProps) {
  const inputId = useId()
  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    onChange(event.target.value)
  }

  return (
    <div className="relative">
      <label className="sr-only" htmlFor={inputId}>
        {label}
      </label>
      <Search
        aria-hidden="true"
        className="text-disabled pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2"
      />
      <Input
        id={inputId}
        type="search"
        value={value}
        onChange={handleChange}
        placeholder={placeholder}
        className="pr-10 pl-9 [&::-webkit-search-cancel-button]:hidden"
      />
      {value ? (
        <button
          type="button"
          onClick={() => onChange('')}
          aria-label="Limpiar búsqueda"
          className="text-secondary hover:text-primary focus-visible:outline-interactive absolute top-1/2 right-2 -translate-y-1/2 rounded p-1 focus-visible:outline-2"
        >
          <X aria-hidden="true" className="size-4" />
        </button>
      ) : null}
    </div>
  )
}
