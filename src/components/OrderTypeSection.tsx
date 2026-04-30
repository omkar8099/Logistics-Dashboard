import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { orderTypeBreakdown } from '../utils/segments';
import { inr, num } from '../utils/format';

interface Props {
  delivered: number;
  netSale: number;
}

export default function OrderTypeSection({ delivered, netSale }: Props) {
  const rows = orderTypeBreakdown(delivered, netSale);
  return (
    <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
      <div className="md:col-span-2 h-56">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={rows} dataKey="count" nameKey="type" innerRadius={55} outerRadius={85} paddingAngle={3}>
              {rows.map((r, i) => <Cell key={i} fill={r.color} />)}
            </Pie>
            <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8 }} formatter={(v: number, _n, p: any) => [`${num(v)} orders (${(p.payload.share * 100).toFixed(0)}%)`, p.payload.type]} />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <div className="md:col-span-3 divide-y divide-slate-100">
        {rows.map((r) => (
          <div key={r.type} className="flex items-center gap-3 py-2.5">
            <span className="w-2.5 h-2.5 rounded-sm shrink-0" style={{ background: r.color }} />
            <div className="flex-1 min-w-0">
              <div className="flex items-baseline justify-between gap-2">
                <span className="font-semibold text-slate-900 text-sm">{r.type}</span>
                <span className="text-xs text-slate-500">{(r.share * 100).toFixed(0)}%</span>
              </div>
              <div className="text-xs text-slate-500">{r.note}</div>
              <div className="h-1 bg-slate-100 rounded-full mt-1.5 overflow-hidden">
                <div className="h-full" style={{ width: `${r.share * 100}%`, background: r.color }} />
              </div>
            </div>
            <div className="text-right shrink-0">
              <div className="text-sm font-bold text-slate-900">{num(r.count)}</div>
              <div className="text-[11px] text-slate-500">{inr(r.value)}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
