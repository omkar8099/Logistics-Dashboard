import { Area, AreaChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import type { DailyOps } from '../types';
import { inr, shortDate } from '../utils/format';

interface Props { rows: DailyOps[]; }

export default function SalesChart({ rows }: Props) {
  const data = rows.map((r) => ({
    date: shortDate(r.iso),
    'Net Sale': Math.round(r.netSaleValue),
    Returns: Math.round(r.returnValue),
  }));
  return (
    <div className="h-72">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="netSaleFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%"   stopColor="#1d4ed8" stopOpacity={0.45} />
              <stop offset="100%" stopColor="#1d4ed8" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="returnFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%"   stopColor="#dc2626" stopOpacity={0.4} />
              <stop offset="100%" stopColor="#dc2626" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
          <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} tickFormatter={(v) => inr(Number(v)).replace('₹', '')} />
          <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #e2e8f0' }} formatter={(v) => inr(Number(v))} />
          <Legend wrapperStyle={{ fontSize: 12 }} />
          <Area type="monotone" dataKey="Net Sale" stroke="#1d4ed8" strokeWidth={2.5} fill="url(#netSaleFill)" />
          <Area type="monotone" dataKey="Returns"  stroke="#dc2626" strokeWidth={2}   fill="url(#returnFill)" />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
