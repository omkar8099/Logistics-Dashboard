import { Bar, BarChart, CartesianGrid, Cell, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { categoryContribution } from '../utils/segments';
import { inr, num, pct } from '../utils/format';

interface Props {
  orders: number;
  delivered: number;
  netSale: number;
  weight: number;
  retailers: number;
}

export default function CategoryContributionPanel({ orders, delivered, netSale, weight, retailers }: Props) {
  const rows = categoryContribution({ orders, delivered, netSale, weight, retailers });
  const chartData = rows.map((r) => ({
    short: r.short,
    Orders: r.orders,
    Deliveries: r.deliveries,
    Retailers: r.retailers,
    color: r.color,
  }));

  return (
    <div className="space-y-5">
      <div style={{ height: 560 }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} layout="vertical" margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
            <XAxis type="number" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
            <YAxis type="category" dataKey="short" width={120} tick={{ fontSize: 11, fill: '#0f172a' }} axisLine={false} tickLine={false} interval={0} />
            <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #e2e8f0' }} />
            <Legend wrapperStyle={{ fontSize: 12 }} />
            <Bar dataKey="Orders"     fill="#1e40af" radius={[0, 4, 4, 0]} />
            <Bar dataKey="Deliveries" fill="#3b82f6" radius={[0, 4, 4, 0]} />
            <Bar dataKey="Retailers"  fill="#60a5fa" radius={[0, 4, 4, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="overflow-x-auto max-h-[420px] overflow-y-auto sticky-thead">
        <table className="min-w-full text-sm">
          <thead>
            <tr className="text-left text-xs uppercase tracking-wider text-slate-500 border-b border-slate-200 bg-slate-50">
              <th className="px-3 py-2 font-medium">Category</th>
              <th className="px-3 py-2 font-medium text-right">Orders</th>
              <th className="px-3 py-2 font-medium text-right">Deliveries</th>
              <th className="px-3 py-2 font-medium text-right">Retailers</th>
              <th className="px-3 py-2 font-medium text-right">Weight</th>
              <th className="px-3 py-2 font-medium text-right">Sales</th>
              <th className="px-3 py-2 font-medium text-right">Share</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={r.category} className={`border-b border-slate-100 hover:bg-brand-50/60 ${i % 2 === 1 ? 'bg-slate-50/40' : 'bg-white'}`}>
                <td className="px-3 py-2">
                  <span className="inline-flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-sm shrink-0" style={{ background: r.color }} />
                    <span className="font-mono text-[11px] text-slate-500">{r.category.split(' ')[0]}</span>
                    <span className="font-semibold text-slate-900">{r.short}</span>
                  </span>
                </td>
                <td className="px-3 py-2 text-right">{num(r.orders)}</td>
                <td className="px-3 py-2 text-right">{num(r.deliveries)}</td>
                <td className="px-3 py-2 text-right">{num(r.retailers)}</td>
                <td className="px-3 py-2 text-right text-slate-600">{num(r.weight)}</td>
                <td className="px-3 py-2 text-right font-medium">{inr(r.value)}</td>
                <td className="px-3 py-2 text-right font-semibold text-slate-900">{pct(r.share * 100)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
