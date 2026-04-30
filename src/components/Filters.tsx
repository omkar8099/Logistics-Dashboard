import { Filter, Info } from 'lucide-react';
import type { OrderType, ProductCategory, Region } from '../types';
import { CATEGORY_MIX, ORDER_TYPE_MIX } from '../utils/segments';

export interface FilterState {
  region: Region | 'All';
  range: '1d' | '7d' | '30d';
  beat: string | 'All';
  distributorId: string | 'All';
  category: ProductCategory | 'All';
  orderType: OrderType | 'All';
}

export const DEFAULT_FILTERS: FilterState = {
  region: 'All', range: '30d', beat: 'All',
  distributorId: 'All', category: 'All', orderType: 'All',
};

interface Props {
  value: FilterState;
  onChange: (patch: Partial<FilterState>) => void;
  distributorOptions?: Array<{ id: string; code: string; name: string }>;
  beatOptions?: string[];
  hideRegion?: boolean;
  hideDistributor?: boolean;
}

const regions: Array<Region | 'All'> = ['All', 'North', 'South', 'East', 'West', 'Central'];
const ranges: Array<{ v: '1d' | '7d' | '30d'; l: string }> = [
  { v: '1d', l: 'Today' },
  { v: '7d', l: '7 days' },
  { v: '30d', l: '30 days' },
];
const orderTypes: Array<OrderType | 'All'> = ['All', ...ORDER_TYPE_MIX.map((m) => m.type)];
const categories: Array<ProductCategory | 'All'> = ['All', ...CATEGORY_MIX.map((m) => m.category)];

export default function Filters({ value, onChange, distributorOptions, beatOptions, hideRegion, hideDistributor }: Props) {
  const softFiltered = value.orderType !== 'All' || value.category !== 'All';

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-3 flex flex-wrap items-center gap-2">
      <div className="flex items-center gap-2 text-xs font-semibold text-slate-600 pl-2">
        <Filter size={14} /> Filters
      </div>

      {!hideRegion && (
        <div className="flex items-center gap-1 bg-slate-100 rounded-lg p-1">
          {regions.map((r) => (
            <button
              key={r}
              onClick={() => onChange({ region: r })}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors ${
                value.region === r ? 'bg-white text-brand-800 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {r}
            </button>
          ))}
        </div>
      )}

      {!hideDistributor && distributorOptions && (
        <select
          value={value.distributorId}
          onChange={(e) => onChange({ distributorId: e.target.value })}
          className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/40"
        >
          <option value="All">All Distributors</option>
          {distributorOptions.map((d) => (
            <option key={d.id} value={d.id}>{d.code} — {d.name}</option>
          ))}
        </select>
      )}

      {beatOptions && beatOptions.length > 0 && (
        <select
          value={value.beat}
          onChange={(e) => onChange({ beat: e.target.value })}
          className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/40"
        >
          <option value="All">All Beats</option>
          {beatOptions.map((b) => <option key={b} value={b}>{b}</option>)}
        </select>
      )}

      <select
        value={value.category}
        onChange={(e) => onChange({ category: e.target.value as ProductCategory | 'All' })}
        className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/40"
      >
        {categories.map((c) => <option key={c} value={c}>{c === 'All' ? 'All Categories' : c}</option>)}
      </select>

      <select
        value={value.orderType}
        onChange={(e) => onChange({ orderType: e.target.value as OrderType | 'All' })}
        className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/40"
      >
        {orderTypes.map((t) => <option key={t} value={t}>{t === 'All' ? 'All Order Types' : t}</option>)}
      </select>

      {softFiltered && (
        <span className="inline-flex items-center gap-1 text-[11px] text-slate-500 bg-slate-50 px-2 py-1 rounded-md border border-slate-200">
          <Info size={11} /> Category & order-type apply to volume splits; line-level filtering wires up with OMS item feed
        </span>
      )}

      <div className="flex items-center gap-1 bg-slate-100 rounded-lg p-1 ml-auto">
        {ranges.map((r) => (
          <button
            key={r.v}
            onClick={() => onChange({ range: r.v })}
            className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors ${
              value.range === r.v ? 'bg-white text-brand-800 shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {r.l}
          </button>
        ))}
      </div>
    </div>
  );
}
