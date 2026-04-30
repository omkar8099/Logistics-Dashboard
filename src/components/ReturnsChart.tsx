import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import type { DailyOps } from '../types';
import { shortDate } from '../utils/format';

interface Props { rows: DailyOps[]; }

export default function ReturnsChart({ rows }: Props) {
  const data = rows.map((r) => ({
    date: shortDate(r.iso),
    Delivered: r.delivered,
    Cancelled: r.returnedCancelled,
    Retry: r.returnedRetry,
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
          <Bar dataKey="Delivered" stackId="a" fill="#1d4ed8" />
          <Bar dataKey="Cancelled" stackId="a" fill="#dc2626" />
          <Bar dataKey="Retry"     stackId="a" fill="#ea580c" radius={[6, 6, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
