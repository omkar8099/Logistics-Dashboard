import type { DailyOps, Distributor } from '../types';
import { summarize } from '../data/mockData';

// Derived counts that aren't stored directly.
// Each delivery typically corresponds to ~1.1 invoices (order split, re-invoicing).
export function uniqueInvoicesFor(r: DailyOps) { return Math.round(r.delivered * 1.12); }
export function retailersServedFor(r: DailyOps) { return Math.round(r.delivered * 0.58); }

export interface NetworkSummary {
  totalDistributors: number;
  totalRetailers: number;
  totalUniqueInvoices: number;
  totalOrders: number;
  totalDeliveries: number;
  totalTrips: number;
  totalVehicles: number;
  avgTimeUtil: number;
  avgWeightUtil: number;
  avgDpUtil: number;
  totalKm: number;
  avgKmPerTrip: number;
  totalNetSale: number;
  totalDeliveryWeight: number;
  sla: { t0: number; t1: number; t2plus: number };
}

export function summarizeNetwork(dists: Distributor[], rangeDays: number): NetworkSummary {
  const perDistRows = dists.map((d) => [...d.daily].sort((a, b) => a.iso.localeCompare(b.iso)).slice(-rangeDays));
  let totalOrders = 0, totalDeliveries = 0, totalTrips = 0, totalKm = 0, totalNetSale = 0, totalWeight = 0;
  let t0 = 0, t1 = 0, t2plus = 0;
  let utilTimeSum = 0, utilWeightSum = 0, utilDpSum = 0, utilCount = 0;
  let totalInvoices = 0;

  for (const rows of perDistRows) {
    for (const r of rows) {
      totalOrders += r.totalAttempt;
      totalDeliveries += r.delivered;
      totalTrips += r.trips;
      totalKm += r.totalKm;
      totalNetSale += r.netSaleValue;
      totalWeight += r.totalDeliveryWeight;
      t0 += r.sla.t0; t1 += r.sla.t1; t2plus += r.sla.t2plus;
      utilTimeSum += r.timeUtilPct;
      utilWeightSum += r.weightUtilPct;
      utilDpSum += r.dpUtilPct;
      utilCount += 1;
      totalInvoices += uniqueInvoicesFor(r);
    }
  }

  return {
    totalDistributors: dists.length,
    totalRetailers: dists.reduce((s, d) => s + d.retailAccounts, 0),
    totalUniqueInvoices: totalInvoices,
    totalOrders, totalDeliveries, totalTrips,
    totalVehicles: dists.reduce((s, d) => s + d.vehicles.length, 0),
    avgTimeUtil: utilCount ? +(utilTimeSum / utilCount).toFixed(2) : 0,
    avgWeightUtil: utilCount ? +(utilWeightSum / utilCount).toFixed(2) : 0,
    avgDpUtil: utilCount ? +(utilDpSum / utilCount).toFixed(2) : 0,
    totalKm: +totalKm.toFixed(2),
    avgKmPerTrip: totalTrips ? +(totalKm / totalTrips).toFixed(2) : 0,
    totalNetSale,
    totalDeliveryWeight: totalWeight,
    sla: { t0, t1, t2plus },
  };
}

export interface DistributorScore {
  id: string;
  code: string;
  name: string;
  city: string;
  region: string;
  gpsEnabled: boolean;
  trips: number;
  deliveries: number;
  retailers: number;
  uniqueInvoices: number;
  netSale: number;
  timeUtil: number;
  weightUtil: number;
  dpUtil: number;
}

export function scoreDistributors(dists: Distributor[], rangeDays: number): DistributorScore[] {
  return dists.map((d) => {
    const windowRows = [...d.daily].sort((a, b) => a.iso.localeCompare(b.iso)).slice(-rangeDays);
    const s = summarize(windowRows);
    const invoices = windowRows.reduce((sum, r) => sum + uniqueInvoicesFor(r), 0);
    return {
      id: d.id, code: d.code, name: d.name, city: d.city, region: d.region, gpsEnabled: d.gpsEnabled,
      trips: s.trips,
      deliveries: s.delivered,
      retailers: d.retailAccounts,
      uniqueInvoices: invoices,
      netSale: s.netSaleValue,
      timeUtil: s.timeUtilPct,
      weightUtil: s.weightUtilPct,
      dpUtil: s.dpUtilPct,
    };
  });
}

// Per-row derived KPIs
export function deliveriesPerTrip(r: DailyOps) {
  return r.trips ? +(r.delivered / r.trips).toFixed(2) : 0;
}
export function deliveriesPerVehicle(r: DailyOps) {
  return r.vehicles ? +(r.delivered / r.vehicles).toFixed(2) : 0;
}
export function distancePerDelivery(r: DailyOps) {
  return r.delivered ? +(r.totalKm / r.delivered).toFixed(2) : 0;
}
export function distancePerTrip(r: DailyOps) {
  return r.trips ? +(r.totalKm / r.trips).toFixed(2) : 0;
}
export function revenuePerTrip(r: DailyOps) {
  return r.trips ? Math.round(r.netSaleValue / r.trips) : 0;
}
export function revenuePerDelivery(r: DailyOps) {
  return r.delivered ? Math.round(r.netSaleValue / r.delivered) : 0;
}
export function returnRate(r: DailyOps) {
  return r.delivered ? +((r.returned / r.delivered) * 100).toFixed(1) : 0;
}
export function cancellationRate(r: DailyOps) {
  return r.totalAttempt ? +((r.returnedCancelled / r.totalAttempt) * 100).toFixed(1) : 0;
}
export function retryRate(r: DailyOps) {
  return r.totalAttempt ? +((r.returnedRetry / r.totalAttempt) * 100).toFixed(1) : 0;
}
export function attemptSuccessRate(r: DailyOps) {
  return r.totalAttempt ? +((r.delivered / r.totalAttempt) * 100).toFixed(1) : 0;
}

// Anomaly detection across a window
export interface Anomaly {
  date: string;
  iso: string;
  kind: 'weight_over_100' | 'high_runtime_low_delivery' | 'high_return_value' | 'low_utilization' | 'low_dp_util';
  label: string;
  detail: string;
  severity: 'warn' | 'critical';
}

export function detectAnomalies(rows: DailyOps[]): Anomaly[] {
  if (rows.length === 0) return [];
  const list: Anomaly[] = [];

  const avgDel = rows.reduce((s, r) => s + r.delivered, 0) / rows.length;
  const avgReturn = rows.reduce((s, r) => s + r.returnValue, 0) / rows.length;
  const avgRun = rows.reduce((s, r) => s + r.avgRunMin, 0) / rows.length;

  for (const r of rows) {
    if (r.weightUtilPct > 100) {
      list.push({
        date: r.date, iso: r.iso,
        kind: 'weight_over_100',
        label: 'Weight util > 100%',
        detail: `${r.weightUtilPct}% — packing or data issue`,
        severity: 'critical',
      });
    }
    if (r.avgRunMin > avgRun * 1.2 && r.delivered < avgDel * 0.75) {
      list.push({
        date: r.date, iso: r.iso,
        kind: 'high_runtime_low_delivery',
        label: 'High runtime, low delivery',
        detail: `${r.avgRunHr} on only ${r.delivered} deliveries (avg ${Math.round(avgDel)})`,
        severity: 'warn',
      });
    }
    if (r.returnValue > avgReturn * 2) {
      list.push({
        date: r.date, iso: r.iso,
        kind: 'high_return_value',
        label: 'High return value',
        detail: `₹${Math.round(r.returnValue).toLocaleString('en-IN')} returned (avg ₹${Math.round(avgReturn).toLocaleString('en-IN')})`,
        severity: 'warn',
      });
    }
    if (r.weightUtilPct < 35 && r.trips >= 4) {
      list.push({
        date: r.date, iso: r.iso,
        kind: 'low_utilization',
        label: 'Low weight utilization',
        detail: `Only ${r.weightUtilPct}% of capacity used across ${r.trips} trips`,
        severity: 'warn',
      });
    }
    if (r.dpUtilPct < 50) {
      list.push({
        date: r.date, iso: r.iso,
        kind: 'low_dp_util',
        label: 'Low delivery-point utilization',
        detail: `${r.dpUtilPct.toFixed(1)}% — under-scheduled route`,
        severity: 'warn',
      });
    }
  }
  return list.sort((a, b) => (a.severity === 'critical' ? -1 : 1) - (b.severity === 'critical' ? -1 : 1));
}
