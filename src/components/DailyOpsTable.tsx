import { useMemo, useState } from 'react';
import type { DailyOps } from '../types';
import { inrFull, num, pct } from '../utils/format';
import { ArrowUpDown, ChevronDown, ChevronUp } from 'lucide-react';

type Key = keyof DailyOps;
type Dir = 'asc' | 'desc';

interface Props {
  rows: DailyOps[];
  onRowClick?: (iso: string) => void;
}

const COLS: Array<{ k: Key; label: string; align?: 'right' | 'left'; fmt?: (v: any) => string }> = [
  { k: 'date',                label: 'Trip Date' },
  { k: 'trips',               label: 'Trips', align: 'right' },
  { k: 'vehicles',            label: 'Vehicles', align: 'right' },
  { k: 'totalKm',             label: 'Total KM', align: 'right', fmt: (v) => v.toFixed(2) },
  { k: 'delivered',           label: 'Delivered', align: 'right' },
  { k: 'returned',            label: 'Returned', align: 'right' },
  { k: 'returnedCancelled',   label: 'Cancelled', align: 'right' },
  { k: 'returnedRetry',       label: 'Retry', align: 'right' },
  { k: 'totalAttempt',        label: 'Attempts', align: 'right' },
  { k: 'netSaleValue',        label: 'Net Sale', align: 'right', fmt: (v) => inrFull(v) },
  { k: 'returnValue',         label: 'Return Value', align: 'right', fmt: (v) => inrFull(v) },
  { k: 'totalNetSale',        label: 'Total Net Sale', align: 'right', fmt: (v) => inrFull(v) },
  { k: 'totalDeliveryWeight', label: 'Weight', align: 'right', fmt: (v) => num(Math.round(v)) },
  { k: 'vehicleVolCapacity',  label: 'Capacity', align: 'right', fmt: (v) => num(Math.round(v)) },
  { k: 'avgRunHr',            label: 'Avg Run Time' },
  { k: 'weightUtilPct',       label: 'Weight %', align: 'right', fmt: (v) => pct(v) },
  { k: 'dpUtilPct',           label: 'DP %', align: 'right', fmt: (v) => pct(v, 2) },
  { k: 'timeUtilPct',         label: 'Time %', align: 'right', fmt: (v) => pct(v, 2) },
];

export default function DailyOpsTable({ rows, onRowClick }: Props) {
  const [sortKey, setSortKey] = useState<Key>('iso');
  const [dir, setDir] = useState<Dir>('desc');

  const sorted = useMemo(() => {
    const out = [...rows].sort((a, b) => {
      const av = (a as any)[sortKey];
      const bv = (b as any)[sortKey];
      if (typeof av === 'number' && typeof bv === 'number') return av - bv;
      return String(av).localeCompare(String(bv));
    });
    if (dir === 'desc') out.reverse();
    return out;
  }, [rows, sortKey, dir]);

  const toggle = (k: Key) => {
    if (k === sortKey) setDir(dir === 'asc' ? 'desc' : 'asc');
    else { setSortKey(k); setDir('desc'); }
  };

  return (
    <div className="overflow-x-auto max-h-[560px] overflow-y-auto">
      <table className="min-w-full text-xs sticky-thead">
        <thead>
          <tr className="text-left uppercase tracking-wider text-slate-500 border-b border-slate-200 bg-slate-50">
            {COLS.map((c) => (
              <th key={c.k} className={`px-3 py-2 font-medium whitespace-nowrap ${c.align === 'right' ? 'text-right' : 'text-left'}`}>
                <button onClick={() => toggle(c.k)} className="inline-flex items-center gap-1 hover:text-slate-900">
                  {c.label}
                  {sortKey === c.k ? (dir === 'asc' ? <ChevronUp size={12} /> : <ChevronDown size={12} />) : <ArrowUpDown size={10} className="opacity-40" />}
                </button>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {sorted.map((r, idx) => {
            const alert = r.weightUtilPct > 100 || (r.returnedCancelled + r.returnedRetry) > r.delivered * 0.25;
            const zebra = idx % 2 === 1 ? 'bg-slate-50/40' : 'bg-white';
            return (
              <tr
                key={r.iso}
                className={`border-b border-slate-100 hover:bg-brand-50/60 ${onRowClick ? 'cursor-pointer' : ''} ${alert ? 'bg-danger-500/5' : zebra}`}
                onClick={() => onRowClick?.(r.iso)}
              >
                {COLS.map((c) => {
                  const v = (r as any)[c.k];
                  const out = c.fmt ? c.fmt(v) : (typeof v === 'number' ? num(v) : v);
                  return (
                    <td key={c.k} className={`px-3 py-2 whitespace-nowrap ${c.align === 'right' ? 'text-right' : ''} ${c.k === 'date' ? 'font-medium text-slate-900' : 'text-slate-700'}`}>
                      {out}
                    </td>
                  );
                })}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
