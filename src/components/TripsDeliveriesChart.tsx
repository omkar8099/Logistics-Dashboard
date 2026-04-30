import { Bar, CartesianGrid, ComposedChart, Legend, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import type { DailyOps } from '../types';
import { shortDate } from '../utils/format';

interface Props { rows: DailyOps[]; }

export default function TripsDeliveriesChart({ rows }: Props) {
  const data = rows.map((r) => ({
    date: shortDate(r.iso),
    Trips: r.trips,
    Deliveries: r.delivered,
    Distance: +r.totalKm.toFixed(0),
  }));
  return (
    <div className="h-72">
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
          <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
          <YAxis yAxisId="left" tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
          <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} tickFormatter={(v) => `${v}km`} />
          <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #e2e8f0' }} />
          <Legend wrapperStyle={{ fontSize: 12 }} />
          <Bar yAxisId="left" dataKey="Trips"      fill="#1e40af" radius={[4, 4, 0, 0]} />
          <Bar yAxisId="left" dataKey="Deliveries" fill="#60a5fa" radius={[4, 4, 0, 0]} />
          <Line yAxisId="right" type="monotone" dataKey="Distance" stroke="#0ea5e9" strokeWidth={2.5} dot={{ r: 3 }} />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}
