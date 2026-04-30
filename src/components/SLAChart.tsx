import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import type { DailyOps } from '../types';
import { shortDate } from '../utils/format';

interface Props { rows: DailyOps[]; }

export default function SLAChart({ rows }: Props) {
  const data = rows.map((r) => ({
    date: shortDate(r.iso),
    'T+0': r.sla.t0,
    'T+1': r.sla.t1,
    'T+2+': r.sla.t2plus,
  }));
  return (
    <div className="h-72">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
          <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
          <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #e2e8f0' }} />
          <Legend wrapperStyle={{ fontSize: 12 }} />
          <Bar dataKey="T+0"  stackId="a" fill="#1e40af" />
          <Bar dataKey="T+1"  stackId="a" fill="#60a5fa" />
          <Bar dataKey="T+2+" stackId="a" fill="#dc2626" radius={[6, 6, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
