import type { DailyOps } from '../types';
import { deliveriesPerTrip, deliveriesPerVehicle, distancePerDelivery, revenuePerTrip, attemptSuccessRate } from '../utils/derived';
import { inr } from '../utils/format';
import { Route, Package, Truck, TrendingUp, CheckCircle2 } from 'lucide-react';

interface Props { rows: DailyOps[]; }

function avg<T>(items: T[], fn: (x: T) => number) {
  if (!items.length) return 0;
  return +(items.reduce((s, x) => s + fn(x), 0) / items.length).toFixed(2);
}

export default function EfficiencyPanel({ rows }: Props) {
  const items = [
    { label: 'Deliveries / Trip',    value: avg(rows, deliveriesPerTrip).toFixed(1),    icon: Package },
    { label: 'Deliveries / Vehicle', value: avg(rows, deliveriesPerVehicle).toFixed(1), icon: Truck },
    { label: 'Distance / Delivery',  value: `${avg(rows, distancePerDelivery).toFixed(2)} km`, icon: Route },
    { label: 'Revenue / Trip',       value: inr(avg(rows, revenuePerTrip)),             icon: TrendingUp },
    { label: 'Attempt Success',      value: `${avg(rows, attemptSuccessRate).toFixed(1)}%`, icon: CheckCircle2 },
  ];
  return (
    <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
      {items.map((it) => {
        const Icon = it.icon;
        return (
          <div key={it.label} className="rounded-lg border border-slate-200 bg-white p-3 flex items-center gap-3">
            <span className="w-9 h-9 rounded-lg bg-brand-50 text-brand-700 flex items-center justify-center shrink-0">
              <Icon size={16} />
            </span>
            <div className="min-w-0">
              <div className="text-xs font-medium text-slate-500 truncate">{it.label}</div>
              <div className="text-base font-bold text-slate-900 truncate">{it.value}</div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
