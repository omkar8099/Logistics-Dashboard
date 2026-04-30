import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import type { Distributor } from '../types';
import GPSBadge from './GPSBadge';
import { summarize } from '../data/mockData';
import { inr, num, pct } from '../utils/format';

interface Props {
  distributors: Distributor[];
}

function utilColor(p: number) {
  if (p >= 75) return 'text-emerald-600';
  if (p >= 55) return 'text-amber-600';
  return 'text-red-600';
}

export default function DistributorTable({ distributors }: Props) {
  return (
    <div className="overflow-x-auto">
      <table className="min-w-full text-sm">
        <thead>
          <tr className="text-left text-xs uppercase tracking-wider text-slate-500 border-b border-slate-200">
            <th className="px-5 py-3 font-medium">Distributor</th>
            <th className="px-3 py-3 font-medium">Region</th>
            <th className="px-3 py-3 font-medium text-right">Trips</th>
            <th className="px-3 py-3 font-medium text-right">Delivered</th>
            <th className="px-3 py-3 font-medium text-right">Returns</th>
            <th className="px-3 py-3 font-medium text-right">Net Sale</th>
            <th className="px-3 py-3 font-medium text-right">Weight Util</th>
            <th className="px-3 py-3 font-medium text-right">Time Util</th>
            <th className="px-3 py-3 font-medium">Status</th>
            <th className="px-3 py-3"></th>
          </tr>
        </thead>
        <tbody>
          {distributors.map((d, idx) => {
            const s = summarize(d.daily);
            const returnShare = s.delivered ? (s.returned / s.delivered) * 100 : 0;
            return (
              <tr key={d.id} className={`border-b border-slate-100 hover:bg-brand-50/60 transition-colors ${idx % 2 === 1 ? 'bg-slate-50/40' : 'bg-white'}`}>
                <td className="px-5 py-3">
                  <Link to={`/distributor/${d.id}`} className="block">
                    <div className="font-semibold text-slate-900">{d.name}</div>
                    <div className="text-xs text-slate-500">{d.code} · {d.city}</div>
                  </Link>
                </td>
                <td className="px-3 py-3 text-slate-700">{d.region}</td>
                <td className="px-3 py-3 text-right font-medium">{num(s.trips)}</td>
                <td className="px-3 py-3 text-right text-slate-700">{num(s.delivered)}</td>
                <td className="px-3 py-3 text-right">
                  <span className={returnShare > 20 ? 'text-red-600 font-semibold' : 'text-slate-700'}>
                    {num(s.returned)}
                  </span>
                  <span className="text-xs text-slate-400 ml-1">({returnShare.toFixed(1)}%)</span>
                </td>
                <td className="px-3 py-3 text-right font-medium">{inr(s.netSaleValue)}</td>
                <td className={`px-3 py-3 text-right font-semibold ${utilColor(s.weightUtilPct)}`}>{pct(s.weightUtilPct)}</td>
                <td className={`px-3 py-3 text-right font-semibold ${utilColor(s.timeUtilPct)}`}>{pct(s.timeUtilPct, 1)}</td>
                <td className="px-3 py-3"><GPSBadge enabled={d.gpsEnabled} /></td>
                <td className="px-3 py-3 text-right">
                  <Link to={`/distributor/${d.id}`} className="text-brand-700 hover:text-brand-900 inline-flex items-center">
                    <ChevronRight size={16} />
                  </Link>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
