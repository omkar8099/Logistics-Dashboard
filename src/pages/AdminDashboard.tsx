import { useMemo, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { Truck } from 'lucide-react';
import TopBar from '../components/TopBar';
import Card from '../components/Card';
import Filters, { type FilterState, DEFAULT_FILTERS } from '../components/Filters';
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
import VehicleTypeBars from '../components/VehicleTypeBars';
import VehicleTable from '../components/VehicleTable';
import OrderTypeSection from '../components/OrderTypeSection';
import StatusSection from '../components/StatusSection';
import PlatformOverview from './PlatformOverview';
import CompanyKpiRow from '../components/CompanyKpiRow';
import NetworkUtilCards from '../components/NetworkUtilCards';
import DistributorComparisonTable from '../components/DistributorComparisonTable';
import CategoryContributionPanel from '../components/CategoryContributionPanel';
import RegionalSummary from '../components/RegionalSummary';
import { aggregateDaily } from '../data/mockData';
import { detectAnomalies, scoreDistributors, summarizeNetwork } from '../utils/derived';
import { ROLE_LABEL } from '../types';
import { useAuth } from '../context/AuthContext';
import { visibleDistributors } from '../utils/scope';
import { companiesStore } from '../data/companies';

export default function AdminDashboard() {
  const { user } = useAuth();
  const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTERS);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  // ---- All hooks must run before any conditional returns ---------------
  const scoped = useMemo(() => visibleDistributors(user), [user]);

  const filteredDists = useMemo(() => {
    let list = scoped;
    if (filters.region !== 'All') list = list.filter((d) => d.region === filters.region);
    if (filters.distributorId !== 'All') list = list.filter((d) => d.id === filters.distributorId);
    return list;
  }, [scoped, filters.region, filters.distributorId]);

  const rangeDays = filters.range === '1d' ? 1 : filters.range === '7d' ? 7 : 30;

  const network = useMemo(() => summarizeNetwork(filteredDists, rangeDays), [filteredDists, rangeDays]);
  const distScores = useMemo(() => scoreDistributors(filteredDists, rangeDays), [filteredDists, rangeDays]);
  const daily = useMemo(() => aggregateDaily(filteredDists).slice(-rangeDays), [filteredDists, rangeDays]);
  const anomalies = useMemo(() => detectAnomalies(daily), [daily]);
  const allVehicles = useMemo(() => filteredDists.flatMap((d) => d.vehicles), [filteredDists]);

  // ---- Conditional renders (after all hooks) ---------------------------
  if (user?.role === 'distributor_user' && user.distributorId) {
    return <Navigate to={`/distributor/${user.distributorId}`} replace />;
  }
  if (user?.role === 'super_admin') {
    return <PlatformOverview />;
  }

  const selected = selectedDate ? daily.find((d) => d.iso === selectedDate) ?? null : null;
  const company = companiesStore.find((c) => c.id === user?.companyId);
  const subtitle = `${company?.name ?? 'Company'} · ${ROLE_LABEL[user?.role ?? 'distributor_admin']}`;

  return (
    <>
      <TopBar title="Company Performance" subtitle={subtitle} />
      <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-slate-50">

        <Filters
          value={filters}
          onChange={(p) => setFilters((s) => ({ ...s, ...p }))}
          distributorOptions={scoped.map((d) => ({ id: d.id, code: d.code, name: d.name }))}
        />

        {scoped.length === 0 && (
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-sm text-amber-800">
            No distributors are in your scope yet. Contact your Distributor Admin to get assigned.
          </div>
        )}

        {/* ===== SUMMARY LAYER ===== */}
        <section className="space-y-4">
          <div className="flex items-baseline justify-between">
            <h2 className="text-sm font-bold text-slate-700">Company Snapshot</h2>
            <span className="text-xs text-slate-400">{filteredDists.length} of {scoped.length} distributors in view · last {rangeDays} day{rangeDays > 1 ? 's' : ''}</span>
          </div>
          <CompanyKpiRow summary={network} />
        </section>

        <section className="space-y-3">
          <h2 className="text-sm font-bold text-slate-700">Network Utilization</h2>
          <NetworkUtilCards summary={network} />
        </section>

        <Card title="Distributor Performance Comparison" subtitle="Sort by any column · Top/Bottom 5 · click row to drill down">
          <DistributorComparisonTable rows={distScores} />
        </Card>

        {/* ===== ORDER STATUS ===== */}
        <Card title="Order Status Distribution" subtitle="Delivered · In Planning · Returned · Partial Return · Cancelled">
          <StatusSection
            delivered={network.totalDeliveries}
            returnedCancelled={daily.reduce((s, r) => s + r.returnedCancelled, 0)}
            returnedRetry={daily.reduce((s, r) => s + r.returnedRetry, 0)}
            totalAttempt={network.totalOrders}
          />
        </Card>

        {/* ===== SLA + GEOGRAPHY ===== */}
        <Card title="Delivery SLA & Aging" subtitle="Same Day · Next Day · T+2+ across the network">
          <SLAKpis sla={network.sla} />
          <div className="mt-5">
            <SLAChart rows={daily} />
          </div>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card title="Geographic Coverage" subtitle="Circle size = volume · colour = utilization" className="lg:col-span-2">
            <IndiaMap distributors={filteredDists} showBeats={filteredDists.length <= 4} />
            <div className="mt-4 flex flex-wrap gap-4 text-xs">
              <div className="flex items-center gap-2"><span className="w-3 h-3 rounded-full bg-emerald-600" /> Time util ≥ 75%</div>
              <div className="flex items-center gap-2"><span className="w-3 h-3 rounded-full bg-amber-500" /> 55%–74%</div>
              <div className="flex items-center gap-2"><span className="w-3 h-3 rounded-full bg-red-600" /> Below 55%</div>
            </div>
          </Card>
          <Card title="By Region" subtitle="Network spread by zone">
            <RegionalSummary distributors={filteredDists} />
          </Card>
        </div>

        {/* ===== CONTRIBUTION ===== */}
        <Card title="Category Contribution" subtitle="Per category: orders, deliveries, retailers, weight, sales">
          <CategoryContributionPanel
            orders={network.totalOrders}
            delivered={network.totalDeliveries}
            netSale={network.totalNetSale}
            weight={network.totalDeliveryWeight}
            retailers={network.totalRetailers}
          />
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card title="Orders by Type" subtitle="Standard · Retail · Express · Bulk">
            <OrderTypeSection delivered={network.totalDeliveries} netSale={network.totalNetSale} />
          </Card>
          <Card title="Fleet Composition" subtitle={`${allVehicles.length} vehicles in scope`}>
            <VehicleTypeBars vehicles={allVehicles} />
          </Card>
        </div>

        {/* ===== DETAILED OPERATIONS ===== */}
        <section className="space-y-4 pt-2">
          <h2 className="text-sm font-bold text-slate-700">Detailed Operations</h2>

          <Card title="Efficiency" subtitle="Derived KPIs averaged across the selected range">
            <EfficiencyPanel rows={daily} />
          </Card>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card title="Trips vs Deliveries + Distance">
              <TripsDeliveriesChart rows={daily} />
            </Card>
            <Card title="Sales Trend">
              <SalesChart rows={daily} />
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card title="Utilization (all 3)" subtitle="Red line = 100%">
              <UtilizationTripleChart rows={daily} />
            </Card>
            <Card title="Delivery Outcomes" subtitle="Delivered · Cancelled · Retry per day">
              <ReturnsChart rows={daily} />
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card title="Anomaly Highlights" subtitle="Auto-flagged days needing review">
              <AnomalyList items={anomalies} onSelect={setSelectedDate} />
            </Card>
            <Card title="Vehicle Insights" subtitle="Per-vehicle utilization · sortable" className="lg:col-span-2">
              <VehicleTable vehicles={allVehicles} />
            </Card>
          </div>

          <Card title="Daily Operations (Deep Dive)" subtitle="Source-of-truth table · click a row for day detail">
            <DailyOpsTable rows={daily} onRowClick={setSelectedDate} />
          </Card>
        </section>

        <div className="flex items-center gap-2 text-[11px] text-slate-500 pt-2">
          <Truck size={12} /> SLA buckets, unique invoices, retailers-served, order-type and category splits are derived from delivered volume. They become exact once item-level OMS data is wired.
        </div>
      </div>

      <DayDetailModal row={selected} onClose={() => setSelectedDate(null)} />
    </>
  );
}
