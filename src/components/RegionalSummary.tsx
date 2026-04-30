import type { Distributor, Region } from '../types';
import { summarize } from '../data/mockData';
import { inr, num, pct } from '../utils/format';

interface Props { distributors: Distributor[]; }

interface RegionRow {
  region: Region;
  distributors: number;
  deliveries: number;
  sales: number;
  timeUtil: number;
}

export default function RegionalSummary({ distributors }: Props) {
  const map = new Map<Region, { distributors: number; deliveries: number; sales: number; utilSum: number; utilCount: number }>();
  for (const d of distributors) {
    const s = summarize(d.daily);
    const cur = map.get(d.region) ?? { distributors: 0, deliveries: 0, sales: 0, utilSum: 0, utilCount: 0 };
    cur.distributors += 1;
    cur.deliveries += s.delivered;
    cur.sales += s.netSaleValue;
    cur.utilSum += s.timeUtilPct;
    cur.utilCount += 1;
    map.set(d.region, cur);
  }

  const rows: RegionRow[] = Array.from(map.entries()).map(([region, r]) => ({
    region,
    distributors: r.distributors,
    deliveries: r.deliveries,
    sales: r.sales,
    timeUtil: r.utilCount ? +(r.utilSum / r.utilCount).toFixed(1) : 0,
  })).sort((a, b) => b.sales - a.sales);

  const maxDel = Math.max(1, ...rows.map((r) => r.deliveries));

  return (
    <div className="space-y-3">
      {rows.map((r) => (
        <div key={r.region}>
          <div className="flex items-baseline justify-between text-xs mb-1">
            <span className="font-semibold text-slate-700">{r.region}</span>
            <span className="text-slate-500">
              {num(r.distributors)} dist · {num(r.deliveries)} del · {inr(r.sales)} · {pct(r.timeUtil, 0)}
            </span>
          </div>
          <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
            <div className="h-full bg-brand-700 transition-all" style={{ width: `${(r.deliveries / maxDel) * 100}%` }} />
          </div>
        </div>
      ))}
      {rows.length === 0 && <div className="text-sm text-slate-500">No regional data in scope.</div>}
    </div>
  );
}
