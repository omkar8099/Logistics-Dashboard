import type { LucideIcon } from 'lucide-react';

interface Props {
  label: string;
  value: string | number;
  delta?: string;
  deltaTone?: 'positive' | 'negative' | 'neutral';
  icon?: LucideIcon;
  hint?: string;
  emphasis?: 'default' | 'alert';
}

export default function KPICard({ label, value, delta, deltaTone = 'neutral', icon: Icon, hint, emphasis }: Props) {
  const toneClasses: Record<string, string> = {
    positive: 'text-success-600 bg-success-500/10',
    negative: 'text-danger-600 bg-danger-500/10',
    neutral: 'text-slate-600 bg-slate-100',
  };

  const bg = emphasis === 'alert' ? 'bg-alert-500/5 border-alert-500/30' : 'bg-white border-slate-200';
  const labelClr = emphasis === 'alert' ? 'text-alert-600' : 'text-slate-500';

  return (
    <div className={`rounded-xl border ${bg} p-4 flex flex-col gap-2 shadow-card hover:shadow-card-hover transition-shadow`}>
      <div className="flex items-center justify-between">
        <span className={`text-xs font-semibold ${labelClr}`}>{label}</span>
        {Icon && (
          <span className="w-9 h-9 rounded-lg bg-brand-50 text-brand-700 flex items-center justify-center">
            <Icon size={16} />
          </span>
        )}
      </div>
      <div className="flex items-baseline gap-2">
        <span className="text-2xl font-bold text-slate-900">{value}</span>
        {delta && (
          <span className={`text-xs font-semibold px-1.5 py-0.5 rounded ${toneClasses[deltaTone]}`}>{delta}</span>
        )}
      </div>
      {hint && <div className="text-xs text-slate-500">{hint}</div>}
    </div>
  );
}
