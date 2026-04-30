import { useState } from 'react';
import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { categoryContribution } from '../utils/segments';
import { inr, num } from '../utils/format';

interface Props {
  delivered: number;
  netSale: number;
}

export default function CategorySection({ delivered, netSale }: Props) {
  const all = categoryContribution({ orders: 0, delivered, netSale, weight: 0, retailers: 0 });
  const [showAll, setShowAll] = useState(false);
  const visible = showAll ? all : all.slice(0, 8);

  const chartData = visible.map((r) => ({ category: r.short, value: r.value, color: r.color }));
  const chartHeight = visible.length * 26 + 40;

  return (
    <div className="space-y-4">
      <div style={{ height: chartHeight }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} layout="vertical" margin={{ top: 5, right: 10, left: 10, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
            <XAxis type="number" tick={{ fontSize: 10, fill: '#64748b' }} axisLine={false} tickLine={false} tickFormatter={(v) => inr(v).replace('₹', '')} />
            <YAxis type="category" dataKey="category" width={110} tick={{ fontSize: 11, fill: '#0f172a' }} axisLine={false} tickLine={false} interval={0} />
            <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #e2e8f0' }} formatter={(v) => inr(Number(v))} />
            <Bar dataKey="value" radius={[0, 6, 6, 0]}>
              {chartData.map((d, i) => <Cell key={i} fill={d.color} />)}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="divide-y divide-slate-100">
        {visible.map((r) => (
          <div key={r.category} className="flex items-center gap-3 py-2">
            <span className="w-2.5 h-2.5 rounded-sm shrink-0" style={{ background: r.color }} />
            <div className="flex-1 min-w-0">
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-sm">
                  <span className="font-mono text-[10px] text-slate-500 mr-1.5">{r.category.split(' ')[0]}</span>
                  <span className="font-semibold text-slate-900">{r.short}</span>
                </span>
                <span className="text-xs text-slate-500">{(r.share * 100).toFixed(0)}%</span>
              </div>
              <div className="text-[11px] text-slate-500">{num(r.deliveries)} deliveries</div>
            </div>
            <div className="text-sm font-bold text-slate-900 shrink-0">{inr(r.value)}</div>
          </div>
        ))}
      </div>

      {all.length > 8 && (
        <button
          onClick={() => setShowAll((s) => !s)}
          className="text-xs font-semibold text-brand-700 hover:text-brand-900 inline-flex items-center gap-1"
        >
          {showAll
            ? <>Show top 8 only <ChevronUp size={12} /></>
            : <>Show all {all.length} categories <ChevronDown size={12} /></>}
        </button>
      )}
    </div>
  );
}
