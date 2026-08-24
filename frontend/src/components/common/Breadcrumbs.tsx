import { ChevronRight } from 'lucide-react'
import { Link } from 'react-router-dom'

interface BreadcrumbItem {
  label: string
  to?: string
}

interface BreadcrumbsProps {
  items: readonly BreadcrumbItem[]
}

export function Breadcrumbs({ items }: BreadcrumbsProps) {
  return (
    <nav aria-label="Migas de pan">
      <ol className="text-secondary flex min-w-0 items-center gap-1 text-xs">
        {items.map((item, index) => (
          <li key={item.label} className="flex min-w-0 items-center gap-1">
            {index > 0 ? (
              <ChevronRight
                aria-hidden="true"
                className="text-disabled size-3.5 shrink-0"
              />
            ) : null}
            {item.to ? (
              <Link
                to={item.to}
                className="hover:text-interactive focus-visible:outline-interactive truncate focus-visible:outline-2 focus-visible:outline-offset-2"
              >
                {item.label}
              </Link>
            ) : (
              <span
                aria-current="page"
                className="text-primary truncate font-medium"
              >
                {item.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  )
}
