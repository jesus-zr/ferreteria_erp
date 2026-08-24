import { Card } from '@/components/ui/Card'
import { Skeleton } from '@/components/feedback/Skeleton'

export function DashboardSkeleton() {
  return (
    <div aria-label="Cargando indicadores" role="status" className="space-y-6">
      <div>
        <Skeleton className="h-8 w-52" />
        <Skeleton className="mt-3 h-4 w-full max-w-lg" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {['productos', 'stock', 'sin-stock', 'alertas'].map((item) => (
          <Card key={item} className="p-5">
            <Skeleton className="h-4 w-28" />
            <Skeleton className="mt-4 h-8 w-16" />
          </Card>
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        {['hoy', 'mes'].map((item) => (
          <Card key={item} className="h-64 p-5">
            <Skeleton className="h-5 w-36" />
            <Skeleton className="mt-8 h-32 w-full" />
          </Card>
        ))}
      </div>
    </div>
  )
}
