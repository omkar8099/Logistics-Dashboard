import { useMemo, useState } from 'react';
import TopBar from '../components/TopBar';
import Card from '../components/Card';
import DailyOpsTable from '../components/DailyOpsTable';
import DayDetailModal from '../components/DayDetailModal';
import { useAuth } from '../context/AuthContext';
import { visibleDistributors } from '../utils/scope';

export default function Trips() {
  const { user } = useAuth();
  const scoped = visibleDistributors(user);
  const [distFilter, setDistFilter] = useState<string>(scoped.length === 1 ? scoped[0].id : 'all');
  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  const rows = useMemo(() => {
    const source = distFilter === 'all' ? scoped : scoped.filter((d) => d.id === distFilter);
    if (distFilter !== 'all' && source[0]) {
      return [...source[0].daily].sort((a, b) => a.iso.localeCompare(b.iso));
    }
    const map = new Map<string, any>();
    for (const dist of source) {
      for (const d of dist.daily) {
        const cur = map.get(d.iso);
        if (!cur) map.set(d.iso, { ...d, sla: { ...d.sla } });
        else {
          cur.trips += d.trips; cur.vehicles += d.vehicles; cur.totalKm += d.totalKm;
          cur.delivered += d.delivered; cur.returned += d.returned;
          cur.returnedCancelled += d.returnedCancelled; cur.returnedRetry += d.returnedRetry;
          cur.totalAttempt += d.totalAttempt;
          cur.netSaleValue += d.netSaleValue; cur.returnValue += d.returnValue; cur.totalNetSale += d.totalNetSale;
          cur.totalDeliveryWeight += d.totalDeliveryWeight; cur.vehicleVolCapacity += d.vehicleVolCapacity;
          cur.avgRunMin = (cur.avgRunMin + d.avgRunMin) / 2;
          cur.weightUtilPct = Math.round((cur.totalDeliveryWeight / Math.max(1, cur.vehicleVolCapacity)) * 100);
          cur.dpUtilPct = +((cur.dpUtilPct + d.dpUtilPct) / 2).toFixed(2);
          cur.timeUtilPct = +((cur.timeUtilPct + d.timeUtilPct) / 2).toFixed(2);
          cur.sla.t0 += d.sla.t0; cur.sla.t1 += d.sla.t1; cur.sla.t2plus += d.sla.t2plus;
        }
      }
    }
    return Array.from(map.values()).sort((a, b) => a.iso.localeCompare(b.iso));
  }, [scoped, distFilter]);

  const selected = selectedDate ? rows.find((r) => r.iso === selectedDate) ?? null : null;

  return (
    <>
      <TopBar title="Trips & Daily Ops" subtitle={`${rows.length} rows in your scope`} />
      <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-slate-50">
        {scoped.length > 1 && (
          <div className="flex flex-wrap items-center gap-2 bg-white border border-slate-200 rounded-lg p-2">
            <span className="text-xs font-semibold text-slate-600 pl-2">Distributor</span>
            <select
              value={distFilter}
              onChange={(e) => setDistFilter(e.target.value)}
              className="px-3 py-1 rounded-md border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/40"
            >
              <option value="all">All distributors (aggregated)</option>
              {scoped.map((d) => <option key={d.id} value={d.id}>{d.code} — {d.name}</option>)}
            </select>
          </div>
        )}

        <Card title="Daily Operations" subtitle="Click a row for full day drill-down · click headers to sort">
          <DailyOpsTable rows={rows} onRowClick={setSelectedDate} />
        </Card>
      </div>

      <DayDetailModal row={selected} onClose={() => setSelectedDate(null)} />
    </>
  );
}
