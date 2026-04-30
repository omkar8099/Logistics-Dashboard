import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpDown, ChevronDown, ChevronUp, ChevronRight, Trophy, TrendingDown } from 'lucide-react';
import type { DistributorScore } from '../utils/derived';
import { inr, num, pct } from '../utils/format';
import GPSBadge from './GPSBadge';

interface Props {
  rows: DistributorScore[];
}

type Key = keyof DistributorScore;
type Dir = 'asc' | 'desc';
type View = 'all' | 'top5' | 'bottom5';

function utilClass(p: number) {
  if (p >= 75) return 'text-emerald-600';
  if (p >= 55) return 'text-amber-600';
  return 'text-red-600';
}

export default function DistributorComparisonTable({ rows }: Props) {
  const [sortKey, setSortKey] = useState<Key>('netSale');
  const [dir, setDir] = useState<Dir>('desc');
  const [view, setView] = useState<View>('all');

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

  const view_rows = view === 'top5' ? sorted.slice(0, 5) : view === 'bottom5' ? sorted.slice(-5).reverse() : sorted;

  const toggle = (k: Key) => {
    if (k === sortKey) setDir(dir === 'asc' ? 'desc' : 'asc');
    else { setSortKey(k); setDir('desc'); }
  };

  const Header = ({ k, label, align = 'left' }: { k: Key; label: string; align?: 'left' | 'right' }) => (
    <th className={`px-3 py-3 font-medium whitespace-nowrap ${align === 'right' ? 'text-right' : 'text-left'}`}>
      <button onClick={() => toggle(k)} className="inline-flex items-center gap-1 hover:text-slate-900">
        {label}
        {sortKey === k ? (dir === 'asc' ? <ChevronUp size={12} /> : <ChevronDown size={12} />) : <ArrowUpDown size={10} className="opacity-40" />}
      </button>
    </th>
  );

  return (
    <div>
      <div className="flex items-center gap-2 mb-3">
        <div className="flex items-center gap-1 bg-slate-100 rounded-lg p-1">
          <button onClick={() => setView('all')} className={`px-3 py-1 text-xs font-medium rounded-md ${view === 'all' ? 'bg-white text-brand-800 shadow-sm' : 'text-slate-600 hover:text-slate-900'}`}>All</button>
          <button onClick={() => { setView('top5'); setSortKey('netSale'); setDir('desc'); }} className={`px-3 py-1 text-xs font-medium rounded-md inline-flex items-center gap-1 ${view === 'top5' ? 'bg-white text-brand-800 shadow-sm' : 'text-slate-600 hover:text-slate-900'}`}>
            <Trophy size={12} /> Top 5
          </button>
          <button onClick={() => { setView('bottom5'); setSortKey('netSale'); setDir('desc'); }} className={`px-3 py-1 text-xs font-medium rounded-md inline-flex items-center gap-1 ${view === 'bottom5' ? 'bg-white text-brand-800 shadow-sm' : 'text-slate-600 hover:text-slate-900'}`}>
            <TrendingDown size={12} /> Bottom 5
          </button>
        </div>
        <div className="text-xs text-slate-500 ml-auto">Ranked by {String(sortKey)} · {dir}</div>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead>
            <tr className="text-left text-xs uppercase tracking-wider text-slate-500 border-b border-slate-200 bg-slate-50">
              <th className="px-3 py-3 font-medium">#</th>
              <Header k="name" label="Distributor" />
              <Header k="trips" label="Trips" align="right" />
              <Header k="deliveries" label="Deliveries" align="right" />
              <Header k="retailers" label="Retailers" align="right" />
              <Header k="uniqueInvoices" label="Invoices" align="right" />
              <Header k="netSale" label="Sales" align="right" />
              <Header k="timeUtil" label="Time %" align="right" />
              <Header k="weightUtil" label="Weight %" align="right" />
              <th className="px-3 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {view_rows.map((r, i) => (
              <tr key={r.id} className={`border-b border-slate-100 hover:bg-brand-50/60 ${i % 2 === 1 ? 'bg-slate-50/40' : 'bg-white'}`}>
                <td className="px-3 py-3 text-slate-500 text-xs">{i + 1}</td>
                <td className="px-3 py-3">
                  <Link to={`/distributor/${r.id}`} className="block">
                    <div className="font-semibold text-slate-900">{r.name}</div>
                    <div className="text-xs text-slate-500 flex items-center gap-2">
                      <span className="font-mono">{r.code}</span>
                      <span>· {r.city}</span>
                      <GPSBadge enabled={r.gpsEnabled} />
                    </div>
                  </Link>
                </td>
                <td className="px-3 py-3 text-right">{num(r.trips)}</td>
                <td className="px-3 py-3 text-right">{num(r.deliveries)}</td>
                <td className="px-3 py-3 text-right">{num(r.retailers)}</td>
                <td className="px-3 py-3 text-right">{num(r.uniqueInvoices)}</td>
                <td className="px-3 py-3 text-right font-medium">{inr(r.netSale)}</td>
                <td className={`px-3 py-3 text-right font-semibold ${utilClass(r.timeUtil)}`}>{pct(r.timeUtil, 1)}</td>
                <td className={`px-3 py-3 text-right font-semibold ${utilClass(r.weightUtil)}`}>{pct(r.weightUtil)}</td>
                <td className="px-3 py-3 text-right">
                  <Link to={`/distributor/${r.id}`} className="text-brand-700 hover:text-brand-900 inline-flex items-center">
                    <ChevronRight size={16} />
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
