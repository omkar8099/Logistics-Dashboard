import TopBar from '../components/TopBar';
import Card from '../components/Card';
import IndiaMap from '../components/IndiaMap';
import { useAuth } from '../context/AuthContext';
import { visibleDistributors } from '../utils/scope';

export default function LiveMap() {
  const { user } = useAuth();
  const visible = visibleDistributors(user);

  return (
    <>
      <TopBar title="Live Map" subtitle="Near-real-time distributor & vehicle coverage" />
      <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-slate-50">
        <Card title="Coverage View" subtitle={`${visible.length} distributors in your scope · circle size = order volume · colour = utilization`}>
          <IndiaMap distributors={visible} height="calc(100vh - 280px)" showBeats={visible.length <= 4} />
          <div className="mt-4 flex flex-wrap gap-4 text-xs">
            <div className="flex items-center gap-2"><span className="w-3 h-3 rounded-full bg-emerald-600" /> Utilization ≥ 75%</div>
            <div className="flex items-center gap-2"><span className="w-3 h-3 rounded-full bg-amber-500" /> 55% – 74%</div>
            <div className="flex items-center gap-2"><span className="w-3 h-3 rounded-full bg-red-600" /> Below 55%</div>
            <div className="flex items-center gap-2 ml-auto text-slate-500">Non-GPS distributors shown as static coverage</div>
          </div>
        </Card>
      </div>
    </>
  );
}
