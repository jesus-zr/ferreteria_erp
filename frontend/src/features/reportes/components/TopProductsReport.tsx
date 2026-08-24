import { BarChart3 } from 'lucide-react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  LabelList,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'

import { Card } from '@/components/ui/Card'
import type { TopSellingProduct } from '@/features/reportes/types/report.types'
import { formatCurrency, formatInteger } from '@/utils/formatters'

interface TopProductsReportProps {
  products: TopSellingProduct[]
}

export function TopProductsReport({ products }: TopProductsReportProps) {
  return (
    <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(420px,0.9fr)]">
      <Card className="p-5">
        <div className="mb-5 flex items-center gap-3">
          <span className="bg-brand-light text-brand flex size-9 items-center justify-center rounded-md">
            <BarChart3 aria-hidden="true" className="size-4" />
          </span>
          <div>
            <h3 className="font-semibold">Unidades vendidas</h3>
            <p className="text-secondary text-xs">Clasificación por cantidad</p>
          </div>
        </div>
        <div style={{ height: Math.max(280, products.length * 46) }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={products}
              layout="vertical"
              margin={{ top: 4, right: 42, bottom: 4, left: 8 }}
            >
              <CartesianGrid
                stroke="var(--color-border)"
                strokeDasharray="3 3"
                horizontal={false}
              />
              <XAxis type="number" allowDecimals={false} />
              <YAxis
                type="category"
                dataKey="nombre"
                width={120}
                tick={{ fontSize: 11, fill: 'var(--color-text-secondary)' }}
              />
              <Tooltip cursor={{ fill: 'var(--color-app-secondary)' }} />
              <Bar
                dataKey="cantidadVendida"
                name="Unidades vendidas"
                fill="var(--color-interactive)"
                radius={[0, 4, 4, 0]}
              >
                <LabelList
                  dataKey="cantidadVendida"
                  position="right"
                  className="fill-primary text-xs"
                />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>

      <Card className="overflow-hidden">
        <div className="border-default border-b px-5 py-4">
          <h3 className="font-semibold">Detalle del ranking</h3>
          <p className="text-secondary mt-1 text-xs">
            Operaciones, unidades e ingresos reales.
          </p>
        </div>
        <div
          role="region"
          aria-label="Ranking detallado de productos"
          tabIndex={0}
          className="focus-visible:outline-interactive overflow-x-auto focus-visible:outline-2 focus-visible:outline-offset-[-2px]"
        >
          <table className="w-full min-w-[560px] text-left text-sm">
            <thead className="bg-app-secondary text-secondary">
              <tr>
                <th scope="col" className="px-4 py-3 font-semibold">
                  Producto
                </th>
                <th scope="col" className="px-4 py-3 text-right font-semibold">
                  Operaciones
                </th>
                <th scope="col" className="px-4 py-3 text-right font-semibold">
                  Unidades
                </th>
                <th scope="col" className="px-4 py-3 text-right font-semibold">
                  Ingresos
                </th>
              </tr>
            </thead>
            <tbody className="divide-default divide-y">
              {products.map((product, index) => (
                <tr key={product.idProducto}>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <span className="bg-app-secondary text-secondary flex size-7 items-center justify-center rounded-full text-xs font-bold">
                        {index + 1}
                      </span>
                      <div>
                        <p className="font-medium">{product.nombre}</p>
                        <p className="text-secondary mt-1 font-mono text-xs">
                          {product.codigo}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums">
                    {formatInteger(product.operaciones)}
                  </td>
                  <td className="px-4 py-3 text-right font-semibold tabular-nums">
                    {formatInteger(product.cantidadVendida)}
                  </td>
                  <td className="px-4 py-3 text-right font-semibold tabular-nums">
                    {formatCurrency(product.ingresos)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  )
}
