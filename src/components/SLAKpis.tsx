import type { SLABuckets } from '../types';
import { num } from '../utils/format';

interface Props { sla: SLABuckets; }

function pct(part: number, whole: number) {
  if (!whole) return '0%';
  return `${((part / whole) * 100).toFixed(1)}%`;
}

export default function SLAKpis({ sla }: Props) {
  const total = sla.t0 + sla.t1 + sla.t2plus;
  const items = [
    { label: 'Same Day (T+0)', count: sla.t0,     tone: 'primary' as const, alert: false },
    { label: 'Next Day (T+1)', count: sla.t1,     tone: 'soft'    as const, alert: false },
    { label: 'T+2 or later',   count: sla.t2plus, tone: 'danger'  as const, alert: sla.t2plus > total * 0.15 },
  ];
  const toneClass: Record<string, { bar: string; bg: string; text: string }> = {
    primary: { bar: 'bg-brand-700', bg: 'bg-brand-50',  text: 'text-brand-700' },
    soft:    { bar: 'bg-brand-300', bg: 'bg-brand-50',  text: 'text-brand-600' },
    danger:  { bar: 'bg-danger-500', bg: 'bg-danger-500/10', text: 'text-danger-600' },
  };
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {items.map((it) => {
        const cc = toneClass[it.tone];
        const share = total ? it.count / total : 0;
        return (
          <div key={it.label} className={`rounded-xl border ${it.alert ? 'border-danger-500/40 bg-danger-500/5' : 'border-slate-200 bg-white'} p-4 shadow-card`}>
            <div className="flex items-center justify-between">
              <span className={`text-xs font-semibold ${it.alert ? 'text-danger-600' : 'text-slate-500'}`}>{it.label}</span>
              <span className={`text-xs font-semibold ${cc.text} ${cc.bg} px-2 py-0.5 rounded-full`}>{pct(it.count, total)}</span>
            </div>
            <div className="text-2xl font-bold text-slate-900 mt-2">{num(it.count)}</div>
            <div className="h-1.5 bg-slate-100 rounded-full mt-3 overflow-hidden">
              <div className={`h-full ${cc.bar} transition-all`} style={{ width: `${share * 100}%` }} />
            </div>
          </div>
        );
      })}
    </div>
  );
}
