import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard, Truck, FileBarChart2, Map, Users, Settings, LogOut,
  Building2, ShieldCheck, Warehouse, ChevronLeft, ChevronRight,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useUI } from '../context/UIContext';
import { ROLE_LABEL } from '../types';
import { companiesStore } from '../data/companies';

interface NavItem {
  to: string;
  icon: typeof LayoutDashboard;
  label: string;
  show: boolean;
}

export default function Sidebar() {
  const { user, logout } = useAuth();
  const { sidebarCollapsed, toggleSidebar } = useUI();
  if (!user) return null;

  const company = companiesStore.find((c) => c.id === user.companyId);
  const brandInitials = company?.code ?? 'QW';

  const isSuper = user.role === 'super_admin';

  // Super Admin (Qwipo platform) gets a slimmer, company-focused nav.
  // Other roles retain the full operations nav.
  const items: NavItem[] = [
    { to: '/',             icon: LayoutDashboard, label: 'Dashboard',    show: true },
    { to: '/companies',    icon: Building2,       label: 'Companies',    show: isSuper },
    { to: '/users',        icon: Users,           label: 'Users',        show: isSuper || user.role === 'distributor_admin' },
    { to: '/permissions',  icon: ShieldCheck,     label: 'Permissions',  show: user.role === 'distributor_admin' },
    { to: '/distributors', icon: Warehouse,       label: 'Distributors', show: user.role !== 'distributor_user' },
    { to: '/live-map',     icon: Map,             label: 'Live Map',     show: true },
    { to: '/trips',        icon: Truck,           label: 'Trips',        show: !isSuper },
    { to: '/reports',      icon: FileBarChart2,   label: 'Reports',      show: true },
    { to: '/settings',     icon: Settings,        label: 'Settings',     show: !isSuper },
  ];

  const linkBase = 'flex items-center gap-3 rounded-lg text-sm font-medium transition-colors';
  const linkActive = 'bg-brand-700 text-white shadow-card';
  const linkIdle = 'text-brand-100 hover:bg-brand-700/50 hover:text-white';

  return (
    <aside className={`${sidebarCollapsed ? 'w-16' : 'w-60'} bg-brand-900 text-white flex flex-col h-full shrink-0 transition-[width] duration-200`}>
      {/* Brand */}
      <div className={`${sidebarCollapsed ? 'px-3' : 'px-5'} py-5 border-b border-brand-800/60 flex items-center ${sidebarCollapsed ? 'justify-center' : 'justify-between'} gap-2`}>
        <div className={`flex items-center gap-2 ${sidebarCollapsed ? '' : 'min-w-0'}`}>
          <div className="w-9 h-9 rounded-lg bg-white text-brand-900 flex items-center justify-center font-bold shrink-0">{brandInitials}</div>
          {!sidebarCollapsed && (
            <div className="min-w-0">
              <div className="font-bold leading-tight truncate">{company?.name ?? 'Qwipo Platform'}</div>
              <div className="text-[11px] text-brand-200 truncate">{ROLE_LABEL[user.role]}</div>
            </div>
          )}
        </div>
      </div>

      <nav className="flex-1 px-2 py-4 space-y-1 overflow-y-auto">
        {items.filter((i) => i.show).map((i) => {
          const Icon = i.icon;
          return (
            <NavLink
              key={i.to}
              to={i.to}
              end={i.to === '/'}
              title={sidebarCollapsed ? i.label : undefined}
              className={({ isActive }) =>
                `${linkBase} ${isActive ? linkActive : linkIdle} ${sidebarCollapsed ? 'justify-center px-2 py-2.5' : 'px-3 py-2.5'}`
              }
            >
              <Icon size={18} className="shrink-0" />
              {!sidebarCollapsed && <span className="truncate">{i.label}</span>}
            </NavLink>
          );
        })}
      </nav>

      {/* Collapse toggle */}
      <div className="px-2 py-2">
        <button
          onClick={toggleSidebar}
          title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          className={`${linkBase} ${linkIdle} w-full ${sidebarCollapsed ? 'justify-center px-2 py-2' : 'px-3 py-2'}`}
        >
          {sidebarCollapsed ? <ChevronRight size={16} /> : <><ChevronLeft size={16} /> <span>Collapse</span></>}
        </button>
      </div>

      {/* Sign out */}
      <div className="px-2 pb-4 border-t border-brand-800/60 pt-3">
        <button
          onClick={logout}
          title={sidebarCollapsed ? 'Sign out' : undefined}
          className={`${linkBase} ${linkIdle} w-full ${sidebarCollapsed ? 'justify-center px-2 py-2.5' : 'px-3 py-2.5'}`}
        >
          <LogOut size={18} className="shrink-0" />
          {!sidebarCollapsed && <span>Sign out</span>}
        </button>
      </div>
    </aside>
  );
}
