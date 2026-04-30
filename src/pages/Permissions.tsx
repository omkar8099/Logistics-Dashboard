import { Navigate } from 'react-router-dom';
import { Check, X } from 'lucide-react';
import TopBar from '../components/TopBar';
import Card from '../components/Card';
import { useAuth } from '../context/AuthContext';
import { DEFAULT_PERMISSIONS } from '../data/companies';
import { ROLE_LABEL, type Permission, type Role } from '../types';

const PERMISSION_LABEL: Record<Permission, string> = {
  view_dashboard: 'View Dashboard',
  download_reports: 'Download Reports',
  view_financial: 'View Financial Data',
  view_category: 'View Category Data',
  drill_down: 'Drill-down Access',
  manage_users: 'Manage Users',
  manage_companies: 'Manage Companies',
};

const ALL_PERMISSIONS: Permission[] = [
  'view_dashboard', 'drill_down', 'download_reports', 'view_financial', 'view_category', 'manage_users', 'manage_companies',
];

const ROLES: Role[] = ['super_admin', 'distributor_admin', 'itc_employee', 'distributor_user'];

export default function Permissions() {
  const { user } = useAuth();
  if (!user || (user.role !== 'super_admin' && user.role !== 'distributor_admin')) {
    return <Navigate to="/" replace />;
  }

  return (
    <>
      <TopBar title="Permissions" subtitle="Default permission matrix by role" />
      <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-slate-50">
        <Card title="Role × Permission Matrix" subtitle="These defaults are applied when a new user of a role is created. Per-user overrides coming in the next iteration.">
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="text-left text-xs uppercase tracking-wider text-slate-500 border-b border-slate-200">
                  <th className="px-5 py-3 font-medium">Permission</th>
                  {ROLES.map((r) => (
                    <th key={r} className="px-3 py-3 font-medium text-center">{ROLE_LABEL[r]}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {ALL_PERMISSIONS.map((p) => (
                  <tr key={p} className="border-b border-slate-100">
                    <td className="px-5 py-3 font-medium text-slate-900">{PERMISSION_LABEL[p]}</td>
                    {ROLES.map((r) => {
                      const has = DEFAULT_PERMISSIONS[r].includes(p);
                      return (
                        <td key={r} className="px-3 py-3 text-center">
                          {has
                            ? <Check size={18} className="inline text-emerald-600" />
                            : <X size={18} className="inline text-slate-300" />}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        <Card title="Your permissions" subtitle="Active in this session">
          <div className="flex flex-wrap gap-2">
            {ALL_PERMISSIONS.map((p) => {
              const has = user.permissions.includes(p);
              return (
                <span
                  key={p}
                  className={`text-xs font-semibold px-3 py-1.5 rounded-full inline-flex items-center gap-1.5 ${has ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-400 line-through'}`}
                >
                  {has ? <Check size={12} /> : <X size={12} />} {PERMISSION_LABEL[p]}
                </span>
              );
            })}
          </div>
        </Card>
      </div>
    </>
  );
}
