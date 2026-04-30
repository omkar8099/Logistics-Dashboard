import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis, Cell } from 'recharts';
import type { Vehicle, VehicleType } from '../types';

interface Props { vehicles: Vehicle[]; }

const ORDER: VehicleType[] = ['2W', '1 Ton', '2 Ton', '3 Ton'];
const COLORS: Record<VehicleType, string> = {
  '2W':    '#60a5fa',
  '1 Ton': '#3b82f6',
  '2 Ton': '#1d4ed8',
  '3 Ton': '#1e3a8a',
};

export default function VehicleTypeBars({ vehicles }: Props) {
  const buckets: Record<VehicleType, { count: number; trips: number }> = {
    '2W': { count: 0, trips: 0 }, '1 Ton': { count: 0, trips: 0 }, '2 Ton': { count: 0, trips: 0 }, '3 Ton': { count: 0, trips: 0 },
  };
  for (const v of vehicles) { buckets[v.type].count += 1; buckets[v.type].trips += v.trips; }
  const data = ORDER.map((t) => ({ type: t, Vehicles: buckets[t].count, Trips: buckets[t].trips }));
  return (
    <div className="h-64">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
          <XAxis dataKey="type" tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
          <YAxis yAxisId="left" tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
          <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
          <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #e2e8f0' }} />
          <Bar yAxisId="left" dataKey="Vehicles" radius={[6, 6, 0, 0]}>
            {data.map((d, i) => <Cell key={i} fill={COLORS[d.type]} />)}
          </Bar>
          <Bar yAxisId="right" dataKey="Trips" radius={[6, 6, 0, 0]} fill="#cbd5e1" opacity={0.7} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
