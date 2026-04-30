import { Download, FileText, Calendar, FileSpreadsheet } from 'lucide-react';
import TopBar from '../components/TopBar';
import Card from '../components/Card';
import { summarize } from '../data/mockData';
import { useAuth } from '../context/AuthContext';
import { visibleDistributors } from '../utils/scope';

const REPORTS = [
  { id: 'daily',    title: 'Daily Operations Report',      desc: 'Full daily rows per distributor — trips, deliveries, returns, sales, utilization', icon: FileText },
  { id: 'returns',  title: 'Returns Breakdown',            desc: 'Cancelled vs retry per day with return value',                                    icon: FileText },
  { id: 'sales',    title: 'Sales & Revenue Report',       desc: 'Net sale, return value, revenue per trip and per delivery',                      icon: FileSpreadsheet },
  { id: 'util',     title: 'Utilization Report',           desc: 'All 3 utilizations (weight, delivery point, time) with overshoot flags',         icon: FileSpreadsheet },
  { id: 'perf',     title: 'Distributor Performance',      desc: 'Aggregated KPIs per distributor with return-rate and anomaly count',              icon: FileSpreadsheet },
  { id: 'anomaly',  title: 'Anomaly Log',                  desc: 'Days flagged by the auto-detection: high returns, >100% util, runtime outliers', icon: FileText },
];

type CsvRow = (string | number)[];
function download(name: string, rows: CsvRow[]) {
  const csv = rows.map((r) => r.map((v) => typeof v === 'string' && v.includes(',') ? `"${v}"` : v).join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${name.toLowerCase().replace(/\s+/g, '-')}-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

function onDownload(id: string, title: string, distributors: ReturnType<typeof visibleDistributors>) {
  if (id === 'daily') {
    const header: CsvRow = ['Distributor Code', 'Date', 'Trips', 'Vehicles', 'Total KM', 'Delivered', 'Returned', 'Cancelled', 'Retry', 'Attempts', 'Net Sale', 'Return Value', 'Total Net Sale', 'Delivery Weight', 'Vehicle Capacity', 'Avg Run Min', 'Avg Run', 'Weight %', 'DP %', 'Time %'];
    const rows: CsvRow[] = [header];
    for (const d of distributors) {
      for (const r of d.daily) {
        rows.push([d.code, r.date, r.trips, r.vehicles, r.totalKm, r.delivered, r.returned, r.returnedCancelled, r.returnedRetry, r.totalAttempt, r.netSaleValue, r.returnValue, r.totalNetSale, r.totalDeliveryWeight, r.vehicleVolCapacity, r.avgRunMin, r.avgRunHr, r.weightUtilPct, r.dpUtilPct, r.timeUtilPct]);
      }
    }
    return download(title, rows);
  }
  if (id === 'perf') {
    const header: CsvRow = ['Distributor Code', 'Name', 'Region', 'Trips', 'Delivered', 'Returned', 'Return Rate %', 'Net Sale', 'Weight Util %', 'DP Util %', 'Time Util %'];
    const rows: CsvRow[] = [header];
    for (const d of distributors) {
      const s = summarize(d.daily);
      const rr = s.delivered ? +((s.returned / s.delivered) * 100).toFixed(1) : 0;
      rows.push([d.code, d.name, d.region, s.trips, s.delivered, s.returned, rr, s.netSaleValue, s.weightUtilPct, s.dpUtilPct, s.timeUtilPct]);
    }
    return download(title, rows);
  }
  if (id === 'returns') {
    const header: CsvRow = ['Distributor', 'Date', 'Delivered', 'Cancelled', 'Retry', 'Total Returned', 'Return Value'];
    const rows: CsvRow[] = [header];
    for (const d of distributors) {
      for (const r of d.daily) {
        rows.push([d.code, r.date, r.delivered, r.returnedCancelled, r.returnedRetry, r.returned, r.returnValue]);
      }
    }
    return download(title, rows);
  }
  if (id === 'sales') {
    const header: CsvRow = ['Distributor', 'Date', 'Trips', 'Delivered', 'Net Sale', 'Return Value', 'Total Net Sale', 'Revenue/Trip', 'Revenue/Delivery'];
    const rows: CsvRow[] = [header];
    for (const d of distributors) {
      for (const r of d.daily) {
        rows.push([d.code, r.date, r.trips, r.delivered, r.netSaleValue, r.returnValue, r.totalNetSale,
          r.trips ? Math.round(r.netSaleValue / r.trips) : 0,
          r.delivered ? Math.round(r.netSaleValue / r.delivered) : 0,
        ]);
      }
    }
    return download(title, rows);
  }
  if (id === 'util') {
    const header: CsvRow = ['Distributor', 'Date', 'Weight %', 'DP %', 'Time %', 'Weight Overshoot'];
    const rows: CsvRow[] = [header];
    for (const d of distributors) {
      for (const r of d.daily) {
        rows.push([d.code, r.date, r.weightUtilPct, r.dpUtilPct, r.timeUtilPct, r.weightUtilPct > 100 ? 'YES' : 'no']);
      }
    }
    return download(title, rows);
  }
  if (id === 'anomaly') {
    const header: CsvRow = ['Distributor', 'Date', 'Weight %', 'DP %', 'Time %', 'Return %', 'Avg Run Min', 'Flag'];
    const rows: CsvRow[] = [header];
    for (const d of distributors) {
      for (const r of d.daily) {
        const rr = r.delivered ? (r.returned / r.delivered) * 100 : 0;
        const flags: string[] = [];
        if (r.weightUtilPct > 100) flags.push('weight>100');
        if (rr > 25) flags.push('high-returns');
        if (r.weightUtilPct < 35 && r.trips >= 4) flags.push('low-util');
        if (flags.length) {
          rows.push([d.code, r.date, r.weightUtilPct, r.dpUtilPct, r.timeUtilPct, +rr.toFixed(1), r.avgRunMin, flags.join(';')]);
        }
      }
    }
    return download(title, rows);
  }
}

export default function Reports() {
  const { user } = useAuth();
  const scoped = visibleDistributors(user);
  return (
    <>
      <TopBar title="Reports & Downloads" subtitle={`Pre-built reports · scoped to ${scoped.length} distributor${scoped.length !== 1 ? 's' : ''}`} />
      <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-slate-50">
        <Card title="Pre-built Reports" subtitle="CSV exports. In production these pull directly from the OMS / DMS feeds.">
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {REPORTS.map((r) => {
              const Icon = r.icon;
              return (
                <div key={r.id} className="border border-slate-200 rounded-xl p-4 flex flex-col gap-3 hover:border-brand-400 transition-colors">
                  <div className="flex items-start gap-3">
                    <span className="w-10 h-10 rounded-lg bg-brand-50 text-brand-700 flex items-center justify-center shrink-0">
                      <Icon size={18} />
                    </span>
                    <div>
                      <div className="font-semibold text-slate-900 text-sm">{r.title}</div>
                      <div className="text-xs text-slate-500 mt-0.5">{r.desc}</div>
                    </div>
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                    <span className="text-xs text-slate-500 inline-flex items-center gap-1"><Calendar size={12} /> Today</span>
                    <button
                      onClick={() => onDownload(r.id, r.title, scoped)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-700 hover:text-brand-900"
                    >
                      <Download size={14} /> Download CSV
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>

        <Card title="Scheduled Reports" subtitle="Auto-emailed to ITC HQ on the configured cadence">
          <div className="divide-y divide-slate-100">
            <div className="flex items-center justify-between py-3">
              <div>
                <div className="font-medium text-slate-900 text-sm">Daily Ops Snapshot</div>
                <div className="text-xs text-slate-500">Every day at 08:00 IST · logistics.hq@itc.in</div>
              </div>
              <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">Active</span>
            </div>
            <div className="flex items-center justify-between py-3">
              <div>
                <div className="font-medium text-slate-900 text-sm">Weekly Utilization Review</div>
                <div className="text-xs text-slate-500">Every Monday 09:00 IST · ops.leaders@itc.in</div>
              </div>
              <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">Active</span>
            </div>
            <div className="flex items-center justify-between py-3">
              <div>
                <div className="font-medium text-slate-900 text-sm">Monthly Distributor Scorecard</div>
                <div className="text-xs text-slate-500">1st of month, 10:00 IST · regional.heads@itc.in</div>
              </div>
              <span className="text-xs font-semibold text-slate-600 bg-slate-100 px-2 py-0.5 rounded-full">Paused</span>
            </div>
          </div>
        </Card>
      </div>
    </>
  );
}
