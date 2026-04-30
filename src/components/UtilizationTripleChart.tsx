import { CartesianGrid, Legend, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import type { DailyOps } from '../types';
import { shortDate } from '../utils/format';

interface Props { rows: DailyOps[]; }

export default function UtilizationTripleChart({ rows }: Props) {
  const data = rows.map((r) => ({
    date: shortDate(r.iso),
    Weight: r.weightUtilPct,
    'Delivery Point': r.dpUtilPct,
    Time: r.timeUtilPct,
  }));
  return (
    <div className="h-72">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
          <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
          <YAxis domain={[0, 115]} tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} tickFormatter={(v) => `${v}%`} />
          <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #e2e8f0' }} formatter={(v: number) => `${v}%`} />
          <Legend wrapperStyle={{ fontSize: 12 }} />
          <ReferenceLine y={100} stroke="#dc2626" strokeDasharray="4 3" />
          <Line type="monotone" dataKey="Weight"          stroke="#1e3a8a" strokeWidth={2.5} dot={{ r: 3 }} />
          <Line type="monotone" dataKey="Delivery Point"  stroke="#3b82f6" strokeWidth={2.5} dot={{ r: 3 }} />
          <Line type="monotone" dataKey="Time"            stroke="#60a5fa" strokeWidth={2.5} dot={{ r: 3 }} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
