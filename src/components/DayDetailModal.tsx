import { X, Package, Truck, Route, TrendingUp, AlertTriangle, Clock, Weight } from 'lucide-react';
import type { DailyOps } from '../types';
import { inr, inrFull, num, pct } from '../utils/format';
import {
  deliveriesPerTrip, deliveriesPerVehicle, distancePerDelivery,
  revenuePerTrip, revenuePerDelivery, returnRate, attemptSuccessRate,
} from '../utils/derived';

interface Props {
  row: DailyOps | null;
  onClose: () => void;
}

function Stat({ label, value, sub, icon: Icon }: { label: string; value: string | number; sub?: string; icon?: any }) {
  return (
    <div className="bg-slate-50 rounded-lg p-3">
      <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
        {Icon && <Icon size={12} />} {label}
      </div>
      <div className="text-lg font-bold text-slate-900 mt-1">{value}</div>
      {sub && <div className="text-xs text-slate-500">{sub}</div>}
    </div>
  );
}

export default function DayDetailModal({ row, onClose }: Props) {
  if (!row) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4" onClick={onClose}>
      <div
        className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <div>
            <div className="text-xs font-medium text-slate-500">Daily Ops Detail</div>
            <h2 className="text-xl font-bold text-slate-900">{row.date}</h2>
          </div>
          <button onClick={onClose} className="p-2 rounded-lg hover:bg-slate-100">
            <X size={18} className="text-slate-600" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          <section>
            <h3 className="text-sm font-semibold text-slate-700 mb-2">Operations</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <Stat label="Trips" value={row.trips} icon={Truck} />
              <Stat label="Vehicles" value={row.vehicles} icon={Truck} />
              <Stat label="Total KM" value={`${row.totalKm.toFixed(2)}`} icon={Route} />
              <Stat label="Avg Run" value={row.avgRunHr} sub={`${row.avgRunMin.toFixed(0)} min`} icon={Clock} />
            </div>
          </section>

          <section>
            <h3 className="text-sm font-semibold text-slate-700 mb-2">Deliveries</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <Stat label="Delivered" value={num(row.delivered)} icon={Package} />
              <Stat label="Returned" value={num(row.returned)} sub={`${row.returnedCancelled} cancelled, ${row.returnedRetry} retry`} icon={AlertTriangle} />
              <Stat label="Attempts" value={num(row.totalAttempt)} />
              <Stat label="Success Rate" value={`${attemptSuccessRate(row)}%`} sub={`Return rate ${returnRate(row)}%`} />
            </div>
          </section>

          <section>
            <h3 className="text-sm font-semibold text-slate-700 mb-2">Sales</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <Stat label="Net Sale" value={inr(row.netSaleValue)} sub={inrFull(row.netSaleValue)} icon={TrendingUp} />
              <Stat label="Returns" value={inr(row.returnValue)} sub={inrFull(row.returnValue)} />
              <Stat label="Total Net Sale" value={inr(row.totalNetSale)} sub={inrFull(row.totalNetSale)} />
              <Stat label="Revenue / Trip" value={inr(revenuePerTrip(row))} sub={`${inr(revenuePerDelivery(row))} / delivery`} />
            </div>
          </section>

          <section>
            <h3 className="text-sm font-semibold text-slate-700 mb-2">Utilization</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <Stat label="Weight" value={pct(row.weightUtilPct)} sub={`${num(Math.round(row.totalDeliveryWeight))} / ${num(Math.round(row.vehicleVolCapacity))}`} icon={Weight} />
              <Stat label="Delivery Point" value={pct(row.dpUtilPct, 2)} />
              <Stat label="Time" value={pct(row.timeUtilPct, 2)} />
              <Stat label="Deliveries / Trip" value={deliveriesPerTrip(row).toFixed(1)} sub={`${deliveriesPerVehicle(row).toFixed(1)} / vehicle`} />
            </div>
          </section>

          <section>
            <h3 className="text-sm font-semibold text-slate-700 mb-2">Efficiency</h3>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              <Stat label="Distance / Delivery" value={`${distancePerDelivery(row)} km`} />
              <Stat label="Distance / Trip" value={`${(row.totalKm / Math.max(1, row.trips)).toFixed(2)} km`} />
              <Stat label="Retry %" value={pct(row.totalAttempt ? (row.returnedRetry / row.totalAttempt) * 100 : 0, 1)} />
            </div>
          </section>

          {row.weightUtilPct > 100 && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-3 text-sm text-red-800">
              <strong>Weight utilization exceeds 100%</strong> — check packing or capacity data for this day.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
