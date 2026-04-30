import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { Building2, Plus, Users as UsersIcon, Truck, Check } from 'lucide-react';
import TopBar from '../components/TopBar';
import Card from '../components/Card';
import { useAuth } from '../context/AuthContext';
import { companiesStore, usersStore } from '../data/companies';
import { distributors } from '../data/mockData';
import { num } from '../utils/format';

export default function Companies() {
  const { user } = useAuth();
  const [, setTick] = useState(0);
  const [draft, setDraft] = useState({ code: '', name: '', active: true });
  const [showForm, setShowForm] = useState(false);

  if (!user || user.role !== 'super_admin') return <Navigate to="/" replace />;

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.code || !draft.name) return;
    companiesStore.push({
      id: `co_${draft.code.toLowerCase().replace(/\s+/g, '_')}_${Date.now()}`,
      code: draft.code.toUpperCase(),
      name: draft.name,
      active: draft.active,
      createdAt: new Date().toISOString().slice(0, 10),
    });
    setDraft({ code: '', name: '', active: true });
    setShowForm(false);
    setTick((t) => t + 1);
  };

  const toggleActive = (id: string) => {
    const c = companiesStore.find((x) => x.id === id);
    if (c) c.active = !c.active;
    setTick((t) => t + 1);
  };

  return (
    <>
      <TopBar title="Companies" subtitle="Platform-level tenants · Super Admin scope" />
      <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-slate-50">
        <div className="flex items-center justify-between">
          <div className="text-sm text-slate-600">{companiesStore.length} companies · {distributors.length} distributors across all</div>
          <button
            onClick={() => setShowForm((s) => !s)}
            className="inline-flex items-center gap-1.5 bg-brand-700 hover:bg-brand-800 text-white text-sm font-semibold px-4 py-2 rounded-lg"
          >
            <Plus size={16} /> Add company
          </button>
        </div>

        {showForm && (
          <Card title="New company">
            <form onSubmit={handleCreate} className="grid grid-cols-1 md:grid-cols-3 gap-3 items-end">
              <div>
                <label className="text-xs font-semibold text-slate-600 mb-1 block">Code</label>
                <input
                  type="text" maxLength={8} required
                  value={draft.code}
                  onChange={(e) => setDraft((d) => ({ ...d, code: e.target.value }))}
                  placeholder="e.g. NESTLE"
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/40"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-600 mb-1 block">Company name</label>
                <input
                  type="text" required
                  value={draft.name}
                  onChange={(e) => setDraft((d) => ({ ...d, name: e.target.value }))}
                  placeholder="e.g. Nestlé India Ltd"
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/40"
                />
              </div>
              <button type="submit" className="bg-brand-700 hover:bg-brand-800 text-white text-sm font-semibold px-4 py-2 rounded-lg inline-flex items-center gap-1">
                <Check size={14} /> Create
              </button>
            </form>
          </Card>
        )}

        <Card>
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="text-left text-xs uppercase tracking-wider text-slate-500 border-b border-slate-200">
                  <th className="px-5 py-3 font-medium">Company</th>
                  <th className="px-3 py-3 font-medium">Code</th>
                  <th className="px-3 py-3 font-medium text-right">Distributors</th>
                  <th className="px-3 py-3 font-medium text-right">Users</th>
                  <th className="px-3 py-3 font-medium">Created</th>
                  <th className="px-3 py-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {companiesStore.map((c) => {
                  const distCount = distributors.filter((d) => d.companyId === c.id).length;
                  const userCount = usersStore.filter((u) => u.companyId === c.id).length;
                  return (
                    <tr key={c.id} className="border-b border-slate-100 hover:bg-slate-50">
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-lg bg-brand-50 text-brand-700 flex items-center justify-center font-bold text-sm">
                            {c.code.slice(0, 2)}
                          </div>
                          <div>
                            <div className="font-semibold text-slate-900">{c.name}</div>
                            <div className="text-xs text-slate-500">{c.id}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-3 font-mono text-slate-700">{c.code}</td>
                      <td className="px-3 py-3 text-right">
                        <span className="inline-flex items-center gap-1 text-slate-700">
                          <Truck size={12} className="text-slate-400" /> {num(distCount)}
                        </span>
                      </td>
                      <td className="px-3 py-3 text-right">
                        <span className="inline-flex items-center gap-1 text-slate-700">
                          <UsersIcon size={12} className="text-slate-400" /> {num(userCount)}
                        </span>
                      </td>
                      <td className="px-3 py-3 text-slate-500 text-xs">{c.createdAt}</td>
                      <td className="px-3 py-3">
                        <button
                          onClick={() => toggleActive(c.id)}
                          className={`text-xs font-semibold px-2 py-0.5 rounded-full ${c.active ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}
                        >
                          {c.active ? 'Active' : 'Inactive'}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>

        <Card title="Platform overview">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
            <div className="bg-slate-50 rounded-lg p-4 flex items-center gap-3">
              <Building2 className="text-brand-700" size={20} />
              <div>
                <div className="text-xs text-slate-500 font-medium">Companies</div>
                <div className="text-2xl font-bold text-slate-900">{companiesStore.length}</div>
              </div>
            </div>
            <div className="bg-slate-50 rounded-lg p-4 flex items-center gap-3">
              <Truck className="text-brand-700" size={20} />
              <div>
                <div className="text-xs text-slate-500 font-medium">Total Distributors</div>
                <div className="text-2xl font-bold text-slate-900">{distributors.length}</div>
              </div>
            </div>
            <div className="bg-slate-50 rounded-lg p-4 flex items-center gap-3">
              <UsersIcon className="text-brand-700" size={20} />
              <div>
                <div className="text-xs text-slate-500 font-medium">Platform Users</div>
                <div className="text-2xl font-bold text-slate-900">{usersStore.length}</div>
              </div>
            </div>
          </div>
        </Card>
      </div>
    </>
  );
}
