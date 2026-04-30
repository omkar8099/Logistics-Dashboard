import { useMemo, useState } from 'react';
import type { Vehicle, VehicleType } from '../types';
import { ArrowUpDown, ChevronDown, ChevronUp } from 'lucide-react';

interface Props {
  vehicles: Vehicle[];
  pageSize?: number;
}

type Key = keyof Vehicle;
type Dir = 'asc' | 'desc';

const TYPE_COLORS: Record<VehicleType, string> = {
  '2W': 'bg-emerald-100 text-emerald-700',
  '1 Ton': 'bg-sky-100 text-sky-700',
  '2 Ton': 'bg-amber-100 text-amber-700',
  '3 Ton': 'bg-violet-100 text-violet-700',
};

function utilClass(p: number) {
  if (p >= 75) return 'text-emerald-600';
  if (p >= 55) return 'text-amber-600';
  return 'text-red-600';
}

export default function VehicleTable({ vehicles, pageSize = 12 }: Props) {
  const [sortKey, setSortKey] = useState<Key>('utilizationPct');
  const [dir, setDir] = useState<Dir>('desc');
  const [page, setPage] = useState(0);
  const [typeFilter, setTypeFilter] = useState<VehicleType | 'All'>('All');

  const filtered = typeFilter === 'All' ? vehicles : vehicles.filter((v) => v.type === typeFilter);

  const sorted = useMemo(() => {
    const out = [...filtered].sort((a, b) => {
      const av = (a as any)[sortKey];
      const bv = (b as any)[sortKey];
      if (typeof av === 'number' && typeof bv === 'number') return av - bv;
      return String(av).localeCompare(String(bv));
    });
    if (dir === 'desc') out.reverse();
    return out;
  }, [filtered, sortKey, dir]);

  const pages = Math.max(1, Math.ceil(sorted.length / pageSize));
  const pageRows = sorted.slice(page * pageSize, (page + 1) * pageSize);

  const toggle = (k: Key) => {
    if (k === sortKey) setDir(dir === 'asc' ? 'desc' : 'asc');
    else { setSortKey(k); setDir('desc'); }
  };

  const Header = ({ k, label, align = 'left' }: { k: Key; label: string; align?: 'left' | 'right' }) => (
    <th className={`px-3 py-2 font-medium whitespace-nowrap ${align === 'right' ? 'text-right' : 'text-left'}`}>
      <button onClick={() => toggle(k)} className="inline-flex items-center gap-1 hover:text-slate-900">
        {label}
        {sortKey === k ? (dir === 'asc' ? <ChevronUp size={12} /> : <ChevronDown size={12} />) : <ArrowUpDown size={10} className="opacity-40" />}
      </button>
    </th>
  );

  const types: Array<VehicleType | 'All'> = ['All', '2W', '1 Ton', '2 Ton', '3 Ton'];

  return (
    <div>
      <div className="flex items-center justify-between mb-3 gap-3 flex-wrap">
        <div className="flex items-center gap-1 bg-slate-100 rounded-lg p-1">
          {types.map((t) => (
            <button
              key={t}
              onClick={() => { setTypeFilter(t); setPage(0); }}
              className={`px-3 py-1 text-xs font-medium rounded-md transition-colors ${typeFilter === t ? 'bg-white text-brand-800 shadow-sm' : 'text-slate-600 hover:text-slate-900'}`}
            >
              {t}
            </button>
          ))}
        </div>
        <div className="text-xs text-slate-500">{sorted.length} vehicles</div>
      </div>
      <div className="overflow-x-auto">
        <table className="min-w-full text-xs">
          <thead>
            <tr className="text-left uppercase tracking-wider text-slate-500 border-b border-slate-200 bg-slate-50">
              <Header k="id"              label="Vehicle ID" />
              <Header k="type"            label="Type" />
              <Header k="assignedBeat"    label="Beat" />
              <Header k="trips"           label="Trips" align="right" />
              <Header k="totalKm"         label="Distance" align="right" />
              <Header k="utilizationPct"  label="Utilization" align="right" />
            </tr>
          </thead>
          <tbody>
            {pageRows.map((v, idx) => (
              <tr key={v.id} className={`border-b border-slate-100 hover:bg-brand-50/60 ${idx % 2 === 1 ? 'bg-slate-50/40' : 'bg-white'}`}>
                <td className="px-3 py-2 font-mono font-medium text-slate-900">{v.id}</td>
                <td className="px-3 py-2">
                  <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${TYPE_COLORS[v.type]}`}>{v.type}</span>
                </td>
                <td className="px-3 py-2 text-slate-700">{v.assignedBeat ?? '—'}</td>
                <td className="px-3 py-2 text-right">{v.trips}</td>
                <td className="px-3 py-2 text-right">{v.totalKm.toLocaleString('en-IN')} km</td>
                <td className={`px-3 py-2 text-right font-semibold ${utilClass(v.utilizationPct)}`}>{v.utilizationPct}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {pages > 1 && (
        <div className="flex items-center justify-end gap-2 mt-3 text-xs text-slate-600">
          <button
            disabled={page === 0}
            onClick={() => setPage((p) => Math.max(0, p - 1))}
            className="px-3 py-1 rounded border border-slate-200 disabled:opacity-40 hover:bg-slate-50"
          >
            Prev
          </button>
          <span>Page {page + 1} of {pages}</span>
          <button
            disabled={page === pages - 1}
            onClick={() => setPage((p) => Math.min(pages - 1, p + 1))}
            className="px-3 py-1 rounded border border-slate-200 disabled:opacity-40 hover:bg-slate-50"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
