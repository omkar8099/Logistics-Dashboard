import { useMemo, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { Plus, Check, Trash2, Mail, Smartphone } from 'lucide-react';
import TopBar from '../components/TopBar';
import Card from '../components/Card';
import { useAuth } from '../context/AuthContext';
import { companiesStore, DEFAULT_PERMISSIONS, formatMobile, usersStore } from '../data/companies';
import { distributors } from '../data/mockData';
import { ROLE_LABEL, type Role } from '../types';

const CREATABLE_ROLES: Role[] = ['itc_employee', 'distributor_user', 'distributor_admin'];

export default function Users() {
  const { user } = useAuth();
  const [, setTick] = useState(0);
  const [showForm, setShowForm] = useState(false);
  const [filterRole, setFilterRole] = useState<Role | 'All'>('All');
  const [filterCompany, setFilterCompany] = useState<string>(user?.role === 'super_admin' ? 'All' : (user?.companyId ?? 'All'));

  const [draft, setDraft] = useState({
    name: '', email: '', mobile: '', role: 'distributor_user' as Role,
    companyId: user?.companyId ?? companiesStore[0].id,
    distributorId: '',
    assignedIds: [] as string[],
  });

  if (!user || (user.role !== 'super_admin' && user.role !== 'distributor_admin')) {
    return <Navigate to="/" replace />;
  }

  const scopedUsers = useMemo(() => {
    let list = usersStore;
    if (user.role === 'distributor_admin') list = list.filter((u) => u.companyId === user.companyId);
    if (filterCompany !== 'All') list = list.filter((u) => u.companyId === filterCompany);
    if (filterRole !== 'All') list = list.filter((u) => u.role === filterRole);
    return list;
  }, [user, filterCompany, filterRole]);

  const availableDistributors = distributors.filter((d) =>
    user.role === 'super_admin' ? d.companyId === draft.companyId : d.companyId === user.companyId
  );

  const toggleAssigned = (id: string) => {
    setDraft((d) => ({
      ...d,
      assignedIds: d.assignedIds.includes(id) ? d.assignedIds.filter((x) => x !== id) : [...d.assignedIds, id],
    }));
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.name || !draft.email) return;
    const cleanedMobile = draft.mobile.replace(/\D/g, '');
    if (cleanedMobile.length !== 10) {
      alert('Mobile number must be 10 digits');
      return;
    }
    if (usersStore.some((u) => u.mobile === cleanedMobile)) {
      alert('A user with this mobile number already exists');
      return;
    }
    const companyId = user.role === 'super_admin' ? draft.companyId : user.companyId!;
    usersStore.push({
      id: `u_${Date.now()}`,
      name: draft.name,
      email: draft.email,
      mobile: cleanedMobile,
      role: draft.role,
      companyId: draft.role === 'super_admin' ? undefined : companyId,
      distributorId: draft.role === 'distributor_user' ? draft.distributorId || availableDistributors[0]?.id : undefined,
      assignedDistributorIds: draft.role === 'itc_employee' ? draft.assignedIds : undefined,
      createdAt: new Date().toISOString().slice(0, 10),
      permissions: DEFAULT_PERMISSIONS[draft.role],
    });
    setDraft({ name: '', email: '', mobile: '', role: 'distributor_user', companyId: companyId, distributorId: '', assignedIds: [] });
    setShowForm(false);
    setTick((t) => t + 1);
  };

  const deleteUser = (id: string) => {
    const idx = usersStore.findIndex((u) => u.id === id);
    if (idx >= 0) usersStore.splice(idx, 1);
    setTick((t) => t + 1);
  };

  const companyName = (id?: string) => companiesStore.find((c) => c.id === id)?.code ?? '—';
  const roleChip: Record<Role, string> = {
    super_admin: 'bg-violet-100 text-violet-700',
    distributor_admin: 'bg-sky-100 text-sky-700',
    itc_employee: 'bg-emerald-100 text-emerald-700',
    distributor_user: 'bg-amber-100 text-amber-700',
  };

  return (
    <>
      <TopBar title="Users" subtitle={`${scopedUsers.length} users in scope`} />
      <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-slate-50">
        <div className="flex flex-wrap items-center gap-3">
          <select
            value={filterRole}
            onChange={(e) => setFilterRole(e.target.value as Role | 'All')}
            className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-sm"
          >
            <option value="All">All roles</option>
            {(['distributor_admin', 'itc_employee', 'distributor_user', 'super_admin'] as Role[]).map((r) => (
              <option key={r} value={r}>{ROLE_LABEL[r]}</option>
            ))}
          </select>
          {user.role === 'super_admin' && (
            <select
              value={filterCompany}
              onChange={(e) => setFilterCompany(e.target.value)}
              className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-sm"
            >
              <option value="All">All companies</option>
              {companiesStore.map((c) => <option key={c.id} value={c.id}>{c.code}</option>)}
            </select>
          )}
          <button
            onClick={() => setShowForm((s) => !s)}
            className="ml-auto inline-flex items-center gap-1.5 bg-brand-700 hover:bg-brand-800 text-white text-sm font-semibold px-4 py-2 rounded-lg"
          >
            <Plus size={16} /> Add user
          </button>
        </div>

        {showForm && (
          <Card title="New user">
            <form onSubmit={handleCreate} className="space-y-3">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <input
                  required type="text" placeholder="Full name"
                  value={draft.name} onChange={(e) => setDraft((d) => ({ ...d, name: e.target.value }))}
                  className="px-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/40"
                />
                <input
                  required type="email" placeholder="Email"
                  value={draft.email} onChange={(e) => setDraft((d) => ({ ...d, email: e.target.value }))}
                  className="px-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/40"
                />
                <div className="flex items-stretch gap-1">
                  <span className="px-2.5 flex items-center text-xs font-semibold text-slate-700 bg-slate-100 rounded-lg border border-slate-200">+91</span>
                  <input
                    required type="tel" inputMode="numeric" maxLength={10}
                    placeholder="10-digit mobile"
                    value={draft.mobile}
                    onChange={(e) => setDraft((d) => ({ ...d, mobile: e.target.value.replace(/\D/g, '').slice(0, 10) }))}
                    className="flex-1 px-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/40"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <select
                  value={draft.role} onChange={(e) => setDraft((d) => ({ ...d, role: e.target.value as Role, assignedIds: [], distributorId: '' }))}
                  className="px-3 py-2 rounded-lg border border-slate-200 text-sm"
                >
                  {CREATABLE_ROLES.map((r) => (<option key={r} value={r}>{ROLE_LABEL[r]}</option>))}
                </select>
                {user.role === 'super_admin' && (
                  <select
                    value={draft.companyId} onChange={(e) => setDraft((d) => ({ ...d, companyId: e.target.value }))}
                    className="px-3 py-2 rounded-lg border border-slate-200 text-sm"
                  >
                    {companiesStore.map((c) => <option key={c.id} value={c.id}>{c.code} — {c.name}</option>)}
                  </select>
                )}
                {draft.role === 'distributor_user' && (
                  <select
                    value={draft.distributorId} onChange={(e) => setDraft((d) => ({ ...d, distributorId: e.target.value }))}
                    className="px-3 py-2 rounded-lg border border-slate-200 text-sm"
                  >
                    <option value="">— select distributor —</option>
                    {availableDistributors.map((d) => <option key={d.id} value={d.id}>{d.code} — {d.name}</option>)}
                  </select>
                )}
              </div>
              {draft.role === 'itc_employee' && (
                <div>
                  <div className="text-xs font-semibold text-slate-600 mb-2">Assigned distributors ({draft.assignedIds.length})</div>
                  <div className="max-h-36 overflow-y-auto border border-slate-200 rounded-lg p-2 grid grid-cols-1 md:grid-cols-2 gap-1">
                    {availableDistributors.map((d) => (
                      <label key={d.id} className="flex items-center gap-2 px-2 py-1 rounded hover:bg-slate-50 text-sm">
                        <input type="checkbox" checked={draft.assignedIds.includes(d.id)} onChange={() => toggleAssigned(d.id)} className="accent-brand-600" />
                        <span className="font-mono text-xs text-slate-500">{d.code}</span>
                        <span className="text-slate-700 truncate">{d.name}</span>
                      </label>
                    ))}
                  </div>
                </div>
              )}
              <button type="submit" className="inline-flex items-center gap-1.5 bg-brand-700 hover:bg-brand-800 text-white text-sm font-semibold px-4 py-2 rounded-lg">
                <Check size={14} /> Create user
              </button>
            </form>
          </Card>
        )}

        <Card>
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="text-left text-xs uppercase tracking-wider text-slate-500 border-b border-slate-200">
                  <th className="px-5 py-3 font-medium">User</th>
                  <th className="px-3 py-3 font-medium">Mobile</th>
                  <th className="px-3 py-3 font-medium">Role</th>
                  <th className="px-3 py-3 font-medium">Company</th>
                  <th className="px-3 py-3 font-medium">Scope</th>
                  <th className="px-3 py-3 font-medium">Last active</th>
                  <th className="px-3 py-3"></th>
                </tr>
              </thead>
              <tbody>
                {scopedUsers.map((u, idx) => {
                  const scopeLabel = u.role === 'super_admin' ? 'All companies'
                    : u.role === 'distributor_admin' ? 'All distributors'
                    : u.role === 'itc_employee' ? `${(u.assignedDistributorIds ?? []).length} distributors`
                    : u.distributorId ? distributors.find((d) => d.id === u.distributorId)?.code ?? '—' : '—';
                  const isSelf = u.id === user.id;
                  return (
                    <tr key={u.id} className={`border-b border-slate-100 hover:bg-brand-50/60 ${idx % 2 === 1 ? 'bg-slate-50/40' : 'bg-white'}`}>
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-brand-700 text-white flex items-center justify-center font-semibold text-xs">
                            {u.name.split(' ').map((p) => p[0]).join('').slice(0, 2).toUpperCase()}
                          </div>
                          <div>
                            <div className="font-semibold text-slate-900 flex items-center gap-2">{u.name}{isSelf && <span className="text-[10px] font-normal text-brand-700 bg-brand-50 px-1.5 py-0.5 rounded">you</span>}</div>
                            <div className="text-xs text-slate-500 inline-flex items-center gap-1"><Mail size={10} /> {u.email}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-3 font-mono text-xs font-semibold text-brand-800 inline-flex items-center gap-1">
                        <Smartphone size={11} className="text-slate-400" /> +91 {formatMobile(u.mobile)}
                      </td>
                      <td className="px-3 py-3">
                        <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${roleChip[u.role]}`}>{ROLE_LABEL[u.role]}</span>
                      </td>
                      <td className="px-3 py-3 font-mono text-xs text-slate-700">{companyName(u.companyId)}</td>
                      <td className="px-3 py-3 text-slate-700">{scopeLabel}</td>
                      <td className="px-3 py-3 text-xs text-slate-500">{u.lastActive ?? u.createdAt}</td>
                      <td className="px-3 py-3 text-right">
                        {!isSelf && (
                          <button onClick={() => deleteUser(u.id)} className="p-1.5 rounded hover:bg-danger-500/10 text-slate-400 hover:text-danger-600" aria-label="Delete">
                            <Trash2 size={14} />
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </>
  );
}
