import type { OrderStatus, OrderType, ProductCategory } from '../types';

// Order types — matches the actual ITC master (Sale + Digital channels).
export const ORDER_TYPE_MIX: Array<{ type: OrderType; share: number; color: string; note: string }> = [
  { type: 'Sale',    share: 0.72, color: '#1e40af', note: 'Standard distributor sales' },
  { type: 'Digital', share: 0.28, color: '#0ea5e9', note: 'App / online channel orders' },
];

// Order statuses — matches the actual ITC master.
export const STATUS_MIX: Array<{ status: OrderStatus; share: number; color: string; note: string }> = [
  { status: 'Delivered',      share: 0.74, color: '#1d4ed8', note: 'Successfully delivered' },
  { status: 'In Planning',    share: 0.10, color: '#60a5fa', note: 'Scheduled, not yet attempted' },
  { status: 'Returned',       share: 0.07, color: '#dc2626', note: 'Full return after delivery' },
  { status: 'Partial Return', share: 0.05, color: '#ea580c', note: 'Partial return / damaged' },
  { status: 'Cancelled',      share: 0.04, color: '#64748b', note: 'Cancelled before delivery' },
];

// Categories — matches the actual ITC master (23 categories).
// Shares are realistic FMCG-distribution weights summing to 1.00.
export const CATEGORY_MIX: Array<{
  category: ProductCategory;
  short: string;       // bare display name e.g. "ATTA"
  share: number;
  color: string;
}> = [
  { category: 'AT - 06 ATTA',              short: 'ATTA',           share: 0.18, color: '#1e3a8a' },
  { category: 'SX - 04 BINGO',             short: 'BINGO',          share: 0.12, color: '#1e40af' },
  { category: 'BI - 03 BISCUIT',           short: 'BISCUIT',        share: 0.10, color: '#1d4ed8' },
  { category: 'SI - 07 SPICES',            short: 'SPICES',         share: 0.08, color: '#2563eb' },
  { category: 'SA - 10 SALT',              short: 'SALT',           share: 0.06, color: '#3b82f6' },
  { category: 'TS - 15 TOILET SOAP',       short: 'TOILET SOAP',    share: 0.05, color: '#60a5fa' },
  { category: 'CG - 01 CIGARETTE',         short: 'CIGARETTE',      share: 0.05, color: '#93c5fd' },
  { category: 'ND - 22 NOODLES',           short: 'NOODLES',        share: 0.05, color: '#0c4a6e' },
  { category: 'CF - 05 CONFECTIONARY',     short: 'CONFECTIONARY',  share: 0.04, color: '#0369a1' },
  { category: 'JU - 28 JUICES',            short: 'JUICES',         share: 0.04, color: '#0284c7' },
  { category: 'DF - 30 GHEE',              short: 'GHEE',           share: 0.03, color: '#0ea5e9' },
  { category: 'CH - 39 CHOCOLATES',        short: 'CHOCOLATES',     share: 0.03, color: '#38bdf8' },
  { category: 'TA - 12 TALCUM POWDER',     short: 'TALCUM POWDER',  share: 0.02, color: '#0891b2' },
  { category: 'HW - 27 HAND WASH',         short: 'HAND WASH',      share: 0.02, color: '#06b6d4' },
  { category: 'FW - 23 FACE WASH',         short: 'FACE WASH',      share: 0.02, color: '#22d3ee' },
  { category: 'DT - 24 DEODORANT',         short: 'DEODORANT',      share: 0.02, color: '#5b21b6' },
  { category: 'FC - 41 FLOOR CLEANER',     short: 'FLOOR CLEANER',  share: 0.02, color: '#7c3aed' },
  { category: 'YB - 99 YOGA BAR',          short: 'YOGA BAR',       share: 0.02, color: '#a78bfa' },
  { category: 'HS - 31 HAND SANITIZER',    short: 'HAND SANITIZER', share: 0.01, color: '#ea580c' },
  { category: 'AL - 29 ANTISEPTIC LIQUID', short: 'ANTISEPTIC',     share: 0.01, color: '#f97316' },
  { category: 'AG - 17 AGARBATTI',         short: 'AGARBATTI',      share: 0.01, color: '#059669' },
  { category: 'MT - 18 MATCHES',           short: 'MATCHES',        share: 0.01, color: '#10b981' },
  { category: 'BC - 50 BREAKFAST CEREALS', short: 'CEREALS',        share: 0.01, color: '#dc2626' },
];

export function orderTypeBreakdown(delivered: number, netSale: number) {
  return ORDER_TYPE_MIX.map((m) => ({
    type: m.type,
    color: m.color,
    note: m.note,
    count: Math.round(delivered * m.share),
    value: Math.round(netSale * m.share),
    share: m.share,
  }));
}

export function statusBreakdown(opts: { delivered: number; returnedCancelled: number; returnedRetry: number; totalAttempt: number }) {
  // Map existing daily numbers onto the 5-status master + synthesize the missing ones.
  const inPlanning = Math.round(opts.totalAttempt * 0.13);
  const fullReturned = Math.max(0, opts.returnedCancelled - Math.round(opts.returnedCancelled * 0.4));
  const cancelled   = Math.round(opts.returnedCancelled * 0.4);
  return STATUS_MIX.map((m) => {
    let count = 0;
    switch (m.status) {
      case 'Delivered':      count = opts.delivered;   break;
      case 'In Planning':    count = inPlanning;       break;
      case 'Returned':       count = fullReturned;     break;
      case 'Partial Return': count = opts.returnedRetry; break;
      case 'Cancelled':      count = cancelled;        break;
    }
    return { status: m.status, color: m.color, note: m.note, count };
  });
}

export function categoryContribution(opts: {
  orders: number;
  delivered: number;
  netSale: number;
  weight: number;
  retailers: number;
}) {
  return CATEGORY_MIX.map((m) => ({
    category: m.category,
    short: m.short,
    color: m.color,
    orders:     Math.round(opts.orders     * m.share),
    deliveries: Math.round(opts.delivered  * m.share),
    retailers:  Math.round(opts.retailers  * m.share),
    weight:     Math.round(opts.weight     * m.share),
    value:      Math.round(opts.netSale    * m.share),
    share: m.share,
  }));
}
