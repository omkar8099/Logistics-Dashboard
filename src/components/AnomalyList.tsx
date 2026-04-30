import { AlertTriangle, AlertCircle } from 'lucide-react';
import type { Anomaly } from '../utils/derived';

interface Props {
  items: Anomaly[];
  onSelect?: (iso: string) => void;
}

export default function AnomalyList({ items, onSelect }: Props) {
  if (items.length === 0) {
    return <div className="text-sm text-slate-500 py-6 text-center">No anomalies detected in this range.</div>;
  }
  return (
    <ul className="divide-y divide-slate-100">
      {items.slice(0, 8).map((a, i) => {
        const Icon = a.severity === 'critical' ? AlertCircle : AlertTriangle;
        const tone = a.severity === 'critical' ? 'text-red-600' : 'text-amber-600';
        const bg = a.severity === 'critical' ? 'bg-red-50' : 'bg-amber-50';
        return (
          <li
            key={i}
            className={`py-3 flex items-start gap-3 ${onSelect ? 'cursor-pointer hover:bg-slate-50 -mx-5 px-5' : ''}`}
            onClick={() => onSelect?.(a.iso)}
          >
            <span className={`w-8 h-8 rounded-lg ${bg} ${tone} flex items-center justify-center shrink-0`}>
              <Icon size={16} />
            </span>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-semibold text-slate-900 text-sm truncate">{a.label}</span>
                <span className="text-xs text-slate-400 shrink-0">{a.date}</span>
              </div>
              <div className="text-xs text-slate-500 mt-0.5">{a.detail}</div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
