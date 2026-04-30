import { Bell, Search } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { ROLE_LABEL } from '../types';

interface Props {
  title: string;
  subtitle?: string;
}

export default function TopBar({ title, subtitle }: Props) {
  const { user } = useAuth();
  const today = new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  const name = user?.name;
  const role = user ? ROLE_LABEL[user.role] : '';

  return (
    <header className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between shrink-0">
      <div>
        <h1 className="text-xl font-bold text-slate-900">{title}</h1>
        {subtitle && <p className="text-sm text-slate-500 mt-0.5">{subtitle}</p>}
      </div>
      <div className="flex items-center gap-3">
        <div className="relative hidden md:block">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            placeholder="Search distributors, trips…"
            className="pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-200 w-64 focus:outline-none focus:ring-2 focus:ring-brand-500/40"
          />
        </div>
        <div className="text-xs text-slate-500 hidden sm:block">{today}</div>
        <button className="p-2 rounded-lg hover:bg-slate-100" aria-label="Notifications">
          <Bell size={18} className="text-slate-600" />
        </button>
        <div className="flex items-center gap-2 pl-3 border-l border-slate-200">
          <div className="w-9 h-9 rounded-full bg-brand-600 text-white flex items-center justify-center font-semibold text-sm">
            {name?.split(' ').map((p) => p[0]).join('').slice(0, 2).toUpperCase() ?? 'U'}
          </div>
          <div className="hidden sm:block">
            <div className="text-sm font-semibold text-slate-900 leading-tight">{name}</div>
            <div className="text-xs text-slate-500">{role}</div>
          </div>
        </div>
      </div>
    </header>
  );
}
