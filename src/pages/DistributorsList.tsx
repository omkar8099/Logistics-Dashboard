import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import TopBar from '../components/TopBar';
import Card from '../components/Card';
import DistributorTable from '../components/DistributorTable';
import type { Region } from '../types';
import { Plus, Search } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { visibleDistributors } from '../utils/scope';

export default function DistributorsList() {
  const { user } = useAuth();
  const [q, setQ] = useState('');
  const [region, setRegion] = useState<Region | 'All'>('All');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');

  const scoped = useMemo(() => visibleDistributors(user), [user]);

  const filtered = useMemo(() => {
    return scoped.filter((d) => {
      const matchQ = !q || d.name.toLowerCase().includes(q.toLowerCase()) || d.code.toLowerCase().includes(q.toLowerCase()) || d.city.toLowerCase().includes(q.toLowerCase());
      const matchR = region === 'All' || d.region === region;
      const matchStatus = statusFilter === 'all' || (statusFilter === 'active' ? d.active : !d.active);
      return matchQ && matchR && matchStatus;
    });
  }, [scoped, q, region, statusFilter]);

  const canCreate = user?.role === 'super_admin' || user?.role === 'distributor_admin';
  const regions: Array<Region | 'All'> = ['All', 'North', 'South', 'East', 'West', 'Central'];

  return (
    <>
      <TopBar title="Distributors" subtitle={`${scoped.length} distributors in your scope`} />
      <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-slate-50">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search by name, code, city…"
              className="pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-200 bg-white w-80 focus:outline-none focus:ring-2 focus:ring-brand-500/40"
            />
          </div>
          <div className="flex items-center gap-1 bg-white border border-slate-200 rounded-lg p-1">
            {regions.map((r) => (
              <button
                key={r}
                onClick={() => setRegion(r)}
                className={`px-3 py-1 text-xs font-medium rounded-md transition-colors ${
                  region === r ? 'bg-brand-700 text-white' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {r}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-1 bg-white border border-slate-200 rounded-lg p-1">
            {(['all', 'active', 'inactive'] as const).map((s) => (
              <button
                key={s}
                onClick={() => setStatusFilter(s)}
                className={`px-3 py-1 text-xs font-medium rounded-md transition-colors capitalize ${
                  statusFilter === s ? 'bg-brand-800 text-white' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {s}
              </button>
            ))}
          </div>

          <div className="ml-auto flex items-center gap-3">
            <span className="text-sm text-slate-500">{filtered.length} results</span>
            {canCreate && (
              <Link
                to="/distributors/new"
                className="inline-flex items-center gap-1.5 bg-brand-800 hover:bg-brand-900 text-white text-sm font-semibold px-4 py-2 rounded-lg shadow-card"
              >
                <Plus size={16} /> Create distributor
              </Link>
            )}
          </div>
        </div>

        <Card>
          <DistributorTable distributors={filtered} />
        </Card>
      </div>
    </>
  );
}
