import { Timer, Weight, Gauge, Route, Navigation } from 'lucide-react';
import type { NetworkSummary } from '../utils/derived';
import { num, pct } from '../utils/format';

interface Props { summary: NetworkSummary; }

export default function NetworkUtilCards({ summary }: Props) {
  const items = [
    { label: 'Avg Time Utilization',   value: pct(summary.avgTimeUtil, 1),   icon: Timer,      hint: 'Run time vs working time' },
    { label: 'Avg Weight Utilization', value: pct(summary.avgWeightUtil, 1), icon: Weight,     hint: 'Load vs capacity' },
    { label: 'Avg DP Utilization',     value: pct(summary.avgDpUtil, 1),     icon: Gauge,      hint: 'Deliveries vs capacity' },
    { label: 'Total Distance',         value: `${num(Math.round(summary.totalKm))} km`, icon: Route,      hint: 'Across all distributors' },
    { label: 'Avg Distance / Trip',    value: `${summary.avgKmPerTrip} km`,  icon: Navigation, hint: 'Network-wide efficiency' },
  ];
  return (
    <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
      {items.map((it) => {
        const Icon = it.icon;
        return (
          <div key={it.label} className="bg-white border border-slate-200 rounded-xl p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-500 font-semibold">{it.label}</span>
              <span className="w-8 h-8 rounded-lg bg-brand-50 text-brand-700 flex items-center justify-center">
                <Icon size={16} />
              </span>
            </div>
            <div className="text-2xl font-bold text-slate-900 mt-2">{it.value}</div>
            <div className="text-xs text-slate-500">{it.hint}</div>
          </div>
        );
      })}
    </div>
  );
}
