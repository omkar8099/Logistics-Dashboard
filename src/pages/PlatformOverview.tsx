import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Building2, Warehouse, Users as UsersIcon, PackageCheck, IndianRupee, Activity, ChevronRight, Power, Route } from 'lucide-react';
import TopBar from '../components/TopBar';
import KPICard from '../components/KPICard';
import Card from '../components/Card';
import IndiaMap from '../components/IndiaMap';
import { companiesStore, usersStore } from '../data/companies';
import { distributors } from '../data/mockData';
import { summarizeNetwork } from '../utils/derived';
import { inr, num, pct } from '../utils/format';

type Range = '7d' | '30d';

export default function PlatformOverview() {
  const [range, setRange] = useState<Range>('30d');
  const rangeDays = range === '7d' ? 7 : 30;

  const rows = useMemo(() => companiesStore.map((c) => {
    const dists = distributors.filter((d) => d.companyId === c.id);
    const active = dists.filter((d) => d.active);
    const network = summarizeNetwork(active, rangeDays);
    const users = usersStore.filter((u) => u.companyId === c.id).length;
    const beats = dists.reduce((s, d) => s + d.beats.length, 0);
    const vehicles = dists.reduce((s, d) => s + d.vehicles.length, 0);
    return { company: c, dists, activeCount: active.length, network, users, beats, vehicles };
  }), [rangeDays]);

  const platform = useMemo(() => ({
    companies: companiesStore.length,
    activeCompanies: companiesStore.filter((c) => c.active).length,
    distributors: distributors.length,
    activeDistributors: distributors.filter((d) => d.active).length,
    users: usersStore.length,
    deliveries: rows.reduce((s, r) => s + r.network.totalDeliveries, 0),
    netSale: rows.reduce((s, r) => s + r.network.totalNetSale, 0),
    avgUtil: rows.length ? +(rows.reduce((s, r) => s + r.network.avgTimeUtil, 0) / rows.length).toFixed(1) : 0,
  }), [rows]);

  return (
    <>
      <TopBar title="Platform Overview" subtitle="Qwipo · companies you serve" />
      <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-slate-50">

        {/* Simple range filter only */}
        <div className="flex items-center justify-end">
          <div className="flex items-center gap-1 bg-white rounded-lg p-1 border border-slate-200 shadow-card">
            {(['7d', '30d'] as const).map((r) => (
              <button
                key={r}
                onClick={() => setRange(r)}
                className={`px-3 py-1 text-xs font-medium rounded-md transition-colors ${
                  range === r ? 'bg-brand-800 text-white' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {r === '7d' ? '7 days' : '30 days'}
              </button>
            ))}
          </div>
        </div>

        {/* Platform KPIs */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          <KPICard label="Companies"        value={`${platform.activeCompanies} / ${platform.companies}`} hint="Active / Total"     icon={Building2} />
          <KPICard label="Distributors"     value={`${platform.activeDistributors} / ${platform.distributors}`} hint="Active / Total" icon={Warehouse} />
          <KPICard label="Platform Users"   value={num(platform.users)}            hint="All roles"             icon={UsersIcon} />
          <KPICard label="Deliveries"       value={num(platform.deliveries)}       hint={`Last ${rangeDays} days`} icon={PackageCheck} />
          <KPICard label="Network Revenue"  value={inr(platform.netSale)}          hint={`Last ${rangeDays} days`} icon={IndianRupee} />
          <KPICard label="Avg Utilization"  value={pct(platform.avgUtil, 1)}        hint="Time-based"            icon={Activity} />
        </div>

        {/* Customer Companies */}
        <Card
          title="Customer Companies"
          subtitle={`${companiesStore.length} companies on the platform · drill into any to see their distributors`}
        >
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {rows.map((r) => (
              <div
                key={r.company.id}
                className={`rounded-xl border p-5 transition-colors ${r.company.active ? 'border-slate-200 hover:border-brand-300 bg-white' : 'border-slate-200 bg-slate-50 opacity-70'}`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-12 h-12 rounded-xl bg-brand-50 text-brand-800 flex items-center justify-center font-bold shadow-card shrink-0">
                      {r.company.code.slice(0, 3)}
                    </div>
                    <div className="min-w-0">
                      <div className="font-bold text-slate-900 text-lg leading-tight truncate">{r.company.name}</div>
                      <div className="text-xs text-slate-500 font-mono">{r.company.code} · onboarded {r.company.createdAt}</div>
                    </div>
                  </div>
                  <span className={`inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full ${r.company.active ? 'bg-success-500/10 text-success-600' : 'bg-slate-200 text-slate-600'}`}>
                    <Power size={10} /> {r.company.active ? 'Active' : 'Inactive'}
                  </span>
                </div>

                {/* Stats grid */}
                <div className="grid grid-cols-3 gap-3 mt-5">
                  <Stat label="Distributors" value={`${r.activeCount} / ${r.dists.length}`} />
                  <Stat label="Users" value={num(r.users)} />
                  <Stat label="Beats" value={num(r.beats)} />
                  <Stat label="Vehicles" value={num(r.vehicles)} />
                  <Stat label="Deliveries" value={num(r.network.totalDeliveries)} />
                  <Stat label="Revenue" value={inr(r.network.totalNetSale)} />
                </div>

                {/* Utilization bar */}
                <div className="mt-4">
                  <div className="flex items-baseline justify-between text-xs mb-1">
                    <span className="text-slate-500">Avg time utilization</span>
                    <span className="font-semibold text-slate-900">{pct(r.network.avgTimeUtil, 1)}</span>
                  </div>
                  <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    <div className="h-full bg-brand-700 transition-all" style={{ width: `${Math.min(100, r.network.avgTimeUtil)}%` }} />
                  </div>
                </div>

                {/* Action row */}
                <div className="mt-5 flex items-center gap-2 pt-4 border-t border-slate-100">
                  <Link
                    to="/distributors"
                    className="flex-1 text-center text-sm font-semibold text-brand-700 hover:text-brand-900 hover:bg-brand-50 rounded-lg py-2 inline-flex items-center justify-center gap-1.5"
                  >
                    <Warehouse size={14} /> View distributors <ChevronRight size={14} />
                  </Link>
                  <Link
                    to="/users"
                    className="flex-1 text-center text-sm font-semibold text-brand-700 hover:text-brand-900 hover:bg-brand-50 rounded-lg py-2 inline-flex items-center justify-center gap-1.5"
                  >
                    <UsersIcon size={14} /> View users <ChevronRight size={14} />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Network map */}
        <Card
          title="Network Coverage"
          subtitle={`${distributors.length} distributors across ${platform.companies} companies · colour = time utilization`}
        >
          <IndiaMap distributors={distributors} />
          <div className="mt-4 flex flex-wrap gap-4 text-xs">
            <div className="flex items-center gap-2"><span className="w-3 h-3 rounded-full bg-brand-700" /> Time util ≥ 75%</div>
            <div className="flex items-center gap-2"><span className="w-3 h-3 rounded-full bg-brand-400" /> 55%–74%</div>
            <div className="flex items-center gap-2"><span className="w-3 h-3 rounded-full bg-danger-500" /> Below 55%</div>
            <div className="flex items-center gap-2 ml-auto text-slate-500"><Route size={12} /> Circle size = volume</div>
          </div>
        </Card>

        <div className="text-[11px] text-slate-500">
          As the platform provider, you see aggregate operational health across all customer companies. Drill into each company (Companies page) or distributor (Distributors page) for detailed visibility.
        </div>
      </div>
    </>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-slate-50 rounded-lg p-2.5">
      <div className="text-[11px] text-slate-500 font-medium">{label}</div>
      <div className="text-base font-bold text-slate-900 mt-0.5">{value}</div>
    </div>
  );
}
