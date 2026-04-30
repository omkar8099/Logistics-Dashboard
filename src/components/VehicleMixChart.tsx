import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import type { Vehicle, VehicleType } from '../types';

interface Props { vehicles: Vehicle[]; }

const COLORS: Record<VehicleType, string> = {
  '2W':    '#60a5fa',
  '1 Ton': '#3b82f6',
  '2 Ton': '#1d4ed8',
  '3 Ton': '#1e3a8a',
};
const ORDER: VehicleType[] = ['2W', '1 Ton', '2 Ton', '3 Ton'];

export default function VehicleMixChart({ vehicles }: Props) {
  const counts: Record<VehicleType, number> = { '2W': 0, '1 Ton': 0, '2 Ton': 0, '3 Ton': 0 };
  for (const v of vehicles) counts[v.type] += 1;
  const data = ORDER.map((t) => ({ type: t, count: counts[t] })).filter((d) => d.count > 0);

  return (
    <div className="h-56 relative">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie data={data} dataKey="count" nameKey="type" innerRadius={50} outerRadius={80} paddingAngle={3}>
            {data.map((d, i) => <Cell key={i} fill={COLORS[d.type]} />)}
          </Pie>
          <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #e2e8f0' }} />
        </PieChart>
      </ResponsiveContainer>
      <div className="absolute top-2 right-2 space-y-1">
        {data.map((d) => (
          <div key={d.type} className="flex items-center gap-2 text-xs">
            <span className="w-2.5 h-2.5 rounded-sm" style={{ background: COLORS[d.type] }} />
            <span className="text-slate-600">{d.type}</span>
            <span className="font-semibold text-slate-900">{d.count}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
