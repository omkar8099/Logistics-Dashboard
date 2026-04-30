import { Building2, Store, Receipt, ShoppingCart, CheckCircle2, Truck, Package } from 'lucide-react';
import type { NetworkSummary } from '../utils/derived';
import { num } from '../utils/format';

interface Props { summary: NetworkSummary; }

export default function CompanyKpiRow({ summary }: Props) {
  const items = [
    { label: 'Total Distributors',    value: num(summary.totalDistributors), icon: Building2,    tint: 'bg-brand-50 text-brand-700' },
    { label: 'Total Retailers',       value: num(summary.totalRetailers),    icon: Store,        tint: 'bg-sky-50 text-sky-700' },
    { label: 'Total Unique Invoices', value: num(summary.totalUniqueInvoices), icon: Receipt,    tint: 'bg-violet-50 text-violet-700' },
    { label: 'Total Orders',          value: num(summary.totalOrders),       icon: ShoppingCart, tint: 'bg-amber-50 text-amber-700' },
    { label: 'Total Deliveries',      value: num(summary.totalDeliveries),   icon: CheckCircle2, tint: 'bg-emerald-50 text-emerald-700' },
    { label: 'Total Trips',           value: num(summary.totalTrips),        icon: Truck,        tint: 'bg-teal-50 text-teal-700' },
    { label: 'Total Vehicles',        value: num(summary.totalVehicles),     icon: Package,      tint: 'bg-rose-50 text-rose-700' },
  ];
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3">
      {items.map((it) => {
        const Icon = it.icon;
        return (
          <div key={it.label} className="bg-white border border-slate-200 rounded-xl p-3 flex flex-col gap-2">
            <span className={`w-8 h-8 rounded-lg ${it.tint} flex items-center justify-center`}>
              <Icon size={16} />
            </span>
            <div>
              <div className="text-xs font-medium text-slate-500">{it.label}</div>
              <div className="text-xl font-bold text-slate-900 leading-tight">{it.value}</div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
