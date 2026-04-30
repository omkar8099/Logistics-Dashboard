import { statusBreakdown } from '../utils/segments';
import { num, pct } from '../utils/format';

interface Props {
  delivered: number;
  returnedCancelled: number;
  returnedRetry: number;
  totalAttempt: number;
}

export default function StatusSection({ delivered, returnedCancelled, returnedRetry, totalAttempt }: Props) {
  const rows = statusBreakdown({ delivered, returnedCancelled, returnedRetry, totalAttempt });
  const total = rows.reduce((s, r) => s + r.count, 0);

  return (
    <div className="space-y-4">
      {/* 5 status pills */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        {rows.map((r) => (
          <div key={r.status} className="rounded-xl border border-slate-200 bg-white p-3 shadow-card">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-sm shrink-0" style={{ background: r.color }} />
              <span className="text-xs font-semibold text-slate-600 truncate">{r.status}</span>
            </div>
            <div className="text-2xl font-bold text-slate-900 mt-1">{num(r.count)}</div>
            <div className="text-[11px] text-slate-500">{pct(total ? (r.count / total) * 100 : 0, 1)} of total</div>
          </div>
        ))}
      </div>

      {/* Single stacked horizontal bar */}
      <div>
        <div className="h-3 rounded-full overflow-hidden flex bg-slate-100">
          {rows.map((r) => {
            const w = total ? (r.count / total) * 100 : 0;
            if (w === 0) return null;
            return <div key={r.status} style={{ width: `${w}%`, background: r.color }} title={`${r.status}: ${num(r.count)}`} />;
          })}
        </div>
        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-slate-600">
          {rows.map((r) => (
            <span key={r.status} className="inline-flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-sm" style={{ background: r.color }} />
              {r.status} <span className="text-slate-400">·</span> <span className="font-semibold text-slate-900">{num(r.count)}</span>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
