import { Sale } from "@/components/StockProvider";

type SalesChartProps = {
  sales: Sale[];
};

function buildHourlyTotals(sales: Sale[]) {
  const now = new Date();
  const buckets: { hour: number; total: number }[] = Array.from({ length: 24 }, (_, i) => ({ hour: i, total: 0 }));
  const cutoff = now.getTime() - 1000 * 60 * 60 * 24;

  for (const sale of sales) {
    const date = new Date(sale.date);
    if (date.getTime() < cutoff) continue;
    const hour = date.getHours();

    const saleTotal = sale.items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
    buckets[hour].total += saleTotal;
  }

  return buckets;
}

export default function SalesChart({ sales }: SalesChartProps) {
  const buckets = buildHourlyTotals(sales);
  const maxValue = Math.max(...buckets.map((b) => b.total), 1);
  const chartHeight = 120;

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-semibold text-slate-900">Évolution des ventes (24h)</h2>
          <p className="text-sm text-slate-500">Montants en FCFA par heure</p>
        </div>
      </div>
      <div className="mt-4">
        <svg viewBox={`0 0 240 ${chartHeight}`} className="w-full h-32">
          {buckets.map((bucket, index) => {
            const barWidth = 8;
            const gap = 2;
            const x = index * (barWidth + gap);
            const height = (bucket.total / maxValue) * (chartHeight - 24);
            const y = chartHeight - height;
            const isActive = bucket.total > 0;
            return (
              <g key={bucket.hour}>
                <rect
                  x={x}
                  y={y}
                  width={barWidth}
                  height={Math.max(height, 2)}
                  fill={isActive ? "#f59e0b" : "#e2e8f0"}
                  rx={2}
                />
                <text
                  x={x + barWidth / 2}
                  y={chartHeight - 2}
                  textAnchor="middle"
                  fontSize="8"
                  fill="#64748b"
                >
                  {bucket.hour}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}
