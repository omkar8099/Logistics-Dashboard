import { useMemo, useState } from 'react';
import { Navigate, Link, useParams } from 'react-router-dom';
import { ArrowLeft, Truck, PackageCheck, PackageX, IndianRupee, Gauge, Timer, Weight, Route, AlertTriangle, MapPin, Users, Store, Power, Phone, Mail, FileText, Building2 } from 'lucide-react';
import TopBar from '../components/TopBar';
import KPICard from '../components/KPICard';
import Card from '../components/Card';
import VehicleMixChart from '../components/VehicleMixChart';
import VehicleTypeBars from '../components/VehicleTypeBars';
import VehicleTable from '../components/VehicleTable';
import GPSBadge from '../components/GPSBadge';
import IndiaMap from '../components/IndiaMap';
import ReturnsChart from '../components/ReturnsChart';
import UtilizationTripleChart from '../components/UtilizationTripleChart';
import SalesChart from '../components/SalesChart';
import TripsDeliveriesChart from '../components/TripsDeliveriesChart';
import EfficiencyPanel from '../components/EfficiencyPanel';
import AnomalyList from '../components/AnomalyList';
import DailyOpsTable from '../components/DailyOpsTable';
import DayDetailModal from '../components/DayDetailModal';
import SLAKpis from '../components/SLAKpis';
import SLAChart from '../components/SLAChart';
import OrderTypeSection from '../components/OrderTypeSection';
import CategorySection from '../components/CategorySection';
import StatusSection from '../components/StatusSection';
import Filters, { type FilterState } from '../components/Filters';
import { distributors, scaleDailyForBeat, setDistributorActive, summarize } from '../data/mockData';
import { detectAnomalies } from '../utils/derived';
import { inr, num, pct } from '../utils/format';
import { useAuth } from '../context/AuthContext';
import { canAccessDistributor } from '../utils/scope';

export default function DistributorDetail() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const d = useMemo(() => distributors.find((x) => x.id === id), [id]);
  const [filters, setFilters] = useState<FilterState>({
    region: 'All', range: '30d', beat: 'All',
  });
  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  if (!d) return <Navigate to="/" replace />;
  if (!canAccessDistributor(user, d.id)) return <Navigate to="/" replace />;

  const canAdmin = user?.role === 'super_admin' || user?.role === 'distributor_admin';

  const beatOptions = d.beats.map((b) => b.name);
  const beatFraction = useMemo(() => {
    if (filters.beat === 'All') return 1;
    const beat = d.beats.find((b) => b.name === filters.beat);
    if (!beat) return 1;
    return beat.customers / Math.max(1, d.uniqueCustomers);
  }, [filters.beat, d]);

  const dailyAsc = useMemo(() => {
    const base = [...d.daily].sort((a, b) => a.iso.localeCompare(b.iso));
    const n = filters.range === '1d' ? 1 : filters.range === '7d' ? 7 : 30;
    const windowed = base.slice(-n);
    return scaleDailyForBeat(windowed, beatFraction);
  }, [d, filters.range, beatFraction]);

  const summary = summarize(dailyAsc);
  const anomalies = detectAnomalies(dailyAsc);
  const selected = selectedDate ? dailyAsc.find((r) => r.iso === selectedDate) ?? null : null;
  const latest = dailyAsc[dailyAsc.length - 1];

  const visibleCustomers = Math.round(d.uniqueCustomers * beatFraction);
  const visibleRetail = Math.round(d.retailAccounts * beatFraction);
  const visibleBeats = filters.beat === 'All' ? d.beats.length : 1;

  return (
    <>
      <TopBar title={d.name} subtitle={`${d.code} · ${d.city}, ${d.state}`} />
      <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-slate-50">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <Link to="/" className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900">
            <ArrowLeft size={16} /> Back to overview
          </Link>
          <div className="flex items-center gap-3">
            <span className={`inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full ${d.active ? 'bg-success-500/10 text-success-600' : 'bg-slate-100 text-slate-600'}`}>
              <Power size={10} /> {d.active ? 'Active' : 'Inactive'}
            </span>
            <GPSBadge enabled={d.gpsEnabled} />
            <span className="text-xs text-slate-500">{d.region} region · latest {latest?.date}</span>
            {canAdmin && (
              <button
                onClick={() => { setDistributorActive(d.id, !d.active); location.reload(); }}
                className="text-xs font-semibold px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 inline-flex items-center gap-1.5"
              >
                <Power size={12} /> {d.active ? 'Deactivate' : 'Activate'}
              </button>
            )}
          </div>
        </div>

        {/* Business profile summary (only when onboarded via Create form) */}
        {(d.contactPersonName || d.phone || d.businessType) && (
          <Card title="Distributor Profile">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
              {d.contactPersonName && (
                <Info icon={Users} label="Contact person" value={d.contactPersonName} />
              )}
              {d.phone && (
                <Info icon={Phone} label="Phone" value={`+91 ${d.phone}`} />
              )}
              {d.email && (
                <Info icon={Mail} label="Email" value={d.email} />
              )}
              {d.businessType && (
                <Info icon={Building2} label="Business type" value={d.businessType} />
              )}
              {d.logisticsDomain && (
                <Info icon={Route} label="Logistics domain" value={d.logisticsDomain} />
              )}
              {d.serviceType && (
                <Info icon={Timer} label="Service type" value={d.serviceType} />
              )}
              {d.gstNumber && (
                <Info icon={FileText} label="GST" value={d.gstNumber} />
              )}
              {d.panNumber && (
                <Info icon={FileText} label="PAN" value={d.panNumber} />
              )}
              {d.address && (
                <div className="col-span-2 md:col-span-4">
                  <div className="flex items-center gap-2 text-xs font-medium text-slate-500 mb-1">
                    <MapPin size={12} /> Address
                  </div>
                  <div className="text-sm text-slate-800">{d.address}</div>
                </div>
              )}
              {d.defaultVehicleTypes && d.defaultVehicleTypes.length > 0 && (
                <div className="col-span-2 md:col-span-4">
                  <div className="flex items-center gap-2 text-xs font-medium text-slate-500 mb-1">
                    <Truck size={12} /> Default vehicle types
                  </div>
                  <div className="flex gap-2 flex-wrap">
                    {d.defaultVehicleTypes.map((t) => (
                      <span key={t} className="text-xs font-semibold px-2 py-0.5 rounded-full bg-brand-50 text-brand-700">{t}</span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </Card>
        )}

        <Filters
          value={filters}
          onChange={(p) => setFilters((s) => ({ ...s, ...p }))}
          beatOptions={beatOptions}
          hideRegion
        />

        {/* PRIMARY KPIs */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <KPICard label="Total Trips"         value={num(summary.trips)}            hint={`${num(summary.vehicles)} vehicle-days`} icon={Truck} />
          <KPICard label="Total Deliveries"    value={num(summary.delivered)}        hint={`${num(summary.totalAttempt)} attempts`} icon={PackageCheck} />
          <KPICard label="Returns"             value={num(summary.returned)}         hint={`${num(summary.returnedCancelled)} cancelled · ${num(summary.returnedRetry)} retry`} icon={PackageX} emphasis={summary.returned > summary.delivered * 0.15 ? 'alert' : 'default'} />
          <KPICard label="Net Sale"            value={inr(summary.netSaleValue)}     hint={`Returns ${inr(summary.returnValue)}`}  icon={IndianRupee} />
          <KPICard label="Weight Util"         value={pct(summary.weightUtilPct)}    hint="Load vs capacity"  icon={Weight} />
          <KPICard label="Delivery Point Util" value={pct(summary.dpUtilPct, 1)}     icon={Gauge} />
          <KPICard label="Time Util"           value={pct(summary.timeUtilPct, 1)}   icon={Timer} />
          <KPICard label="Distance"            value={`${num(Math.round(summary.totalKm))} km`} hint={`Avg run ${summary.avgRunMin.toFixed(0)} min`} icon={Route} />
        </div>

        {/* COVERAGE KPIs */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <KPICard label="Beats"              value={num(visibleBeats)}      hint={filters.beat === 'All' ? 'Assigned routes' : `Filtered: ${filters.beat}`} icon={MapPin} />
          <KPICard label="Unique Customers"   value={num(visibleCustomers)}  hint="Active in selected beat(s)"   icon={Users} />
          <KPICard label="Retail Accounts"    value={num(visibleRetail)}     hint="Retail outlets served"        icon={Store} />
        </div>

        {anomalies.some((a) => a.severity === 'critical') && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-start gap-3">
            <AlertTriangle className="text-red-600 shrink-0 mt-0.5" size={20} />
            <div className="flex-1">
              <div className="font-semibold text-red-900">Critical anomalies detected</div>
              <div className="text-sm text-red-700 mt-0.5">Review the flagged days below.</div>
            </div>
          </div>
        )}

        {/* ORDER STATUS */}
        <Card title="Order Status Distribution" subtitle="Delivered · In Planning · Returned · Partial Return · Cancelled">
          <StatusSection
            delivered={summary.delivered}
            returnedCancelled={summary.returnedCancelled}
            returnedRetry={summary.returnedRetry}
            totalAttempt={summary.totalAttempt}
          />
        </Card>

        {/* SLA */}
        <Card title="Delivery SLA & Aging" subtitle="Same Day · Next Day · T+2+ · estimated from delivered volume & avg run time">
          <SLAKpis sla={summary.sla} />
          <div className="mt-5">
            <SLAChart rows={dailyAsc} />
          </div>
        </Card>

        {/* EFFICIENCY */}
        <Card title="Efficiency">
          <EfficiencyPanel rows={dailyAsc} />
        </Card>

        {/* TRENDS */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card title="Trips vs Deliveries + Distance">
            <TripsDeliveriesChart rows={dailyAsc} />
          </Card>
          <Card title="Sales Trend">
            <SalesChart rows={dailyAsc} />
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card title="Utilization (all 3)" subtitle="Red line = 100%">
            <UtilizationTripleChart rows={dailyAsc} />
          </Card>
          <Card title="Delivery Outcomes" subtitle="Delivered · Cancelled · Retry per day">
            <ReturnsChart rows={dailyAsc} />
          </Card>
        </div>

        {/* COVERAGE MAP */}
        <Card title="Coverage & Beats" subtitle={`${d.beats.length} beats · customers shown as blue markers`}>
          <IndiaMap distributors={[d]} showBeats height="400px" focusDistributor={d.id} />
        </Card>

        {/* ORDER TYPE & CATEGORY BREAKDOWN */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card title="Orders by Type" subtitle="Standard · Retail · Express · Bulk">
            <OrderTypeSection delivered={summary.delivered} netSale={summary.netSaleValue} />
          </Card>
          <Card title="Sales by Product Category" subtitle="Revenue distribution">
            <CategorySection delivered={summary.delivered} netSale={summary.netSaleValue} />
          </Card>
        </div>

        {/* VEHICLE INSIGHTS */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card title="Fleet Mix" subtitle={`${d.vehicles.length} vehicles assigned`}>
            <VehicleMixChart vehicles={d.vehicles} />
          </Card>
          <Card title="Vehicle Type vs Usage" subtitle="Count vs total trips" className="lg:col-span-2">
            <VehicleTypeBars vehicles={d.vehicles} />
          </Card>
        </div>

        <Card title="Vehicle Insights" subtitle="Per-vehicle ID, beat, trips, and utilization · click a column to sort">
          <VehicleTable vehicles={d.vehicles} />
        </Card>

        {/* ANOMALIES + DAILY */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card title="Anomalies" subtitle="Click a row to open day detail" className="lg:col-span-1">
            <AnomalyList items={anomalies} onSelect={setSelectedDate} />
          </Card>
          <Card title="Daily Operations" subtitle="Click a date for full drill-down" className="lg:col-span-2">
            <DailyOpsTable rows={dailyAsc} onRowClick={setSelectedDate} />
          </Card>
        </div>
      </div>

      <DayDetailModal row={selected} onClose={() => setSelectedDate(null)} />
    </>
  );
}

function Info({ icon: Icon, label, value }: { icon: any; label: string; value: string }) {
  return (
    <div>
      <div className="flex items-center gap-2 text-xs font-medium text-slate-500 mb-1">
        <Icon size={12} /> {label}
      </div>
      <div className="text-sm font-semibold text-slate-900 break-words">{value}</div>
    </div>
  );
}
