import { MapContainer, TileLayer, CircleMarker, Polyline, Popup } from 'react-leaflet';
import { Link } from 'react-router-dom';
import type { Distributor } from '../types';
import { summarize } from '../data/mockData';
import { inr, num, pct } from '../utils/format';

interface Props {
  distributors: Distributor[];
  height?: string;
  showBeats?: boolean;
  focusDistributor?: string;
}

function colorFor(util: number) {
  if (util >= 75) return '#1d4ed8';   // primary blue (good)
  if (util >= 55) return '#60a5fa';   // light blue (ok)
  return '#dc2626';                    // red (poor — exception)
}

export default function IndiaMap({ distributors, height = '480px', showBeats = false, focusDistributor }: Props) {
  const focus = focusDistributor ? distributors.find((d) => d.id === focusDistributor) : null;
  const center: [number, number] = focus ? [focus.lat, focus.lng] : [22.5, 80];
  const zoom = focus ? 10 : 5;

  return (
    <div style={{ height }} className="rounded-xl overflow-hidden border border-slate-200 bg-slate-50">
      <MapContainer center={center} zoom={zoom} scrollWheelZoom={false} style={{ height: '100%', width: '100%' }}>
        {/* Light positron-style basemap from CartoDB */}
        <TileLayer
          attribution='&copy; OpenStreetMap &copy; CartoDB'
          url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
          subdomains="abcd"
          maxZoom={20}
        />

        {/* Beat → distributor connecting routes (only when beats are shown) */}
        {showBeats && distributors.map((d) =>
          d.beats.map((b) => (
            <Polyline
              key={`route-${b.id}`}
              positions={[[d.lat, d.lng], [d.lat + b.latOffset, d.lng + b.lngOffset]]}
              pathOptions={{ color: '#3b82f6', weight: 1.4, opacity: 0.45, dashArray: '4 4' }}
            />
          ))
        )}

        {distributors.map((d) => {
          const s = summarize(d.daily);
          return (
            <CircleMarker
              key={d.id}
              center={[d.lat, d.lng]}
              radius={Math.max(8, Math.min(22, s.delivered / 80))}
              pathOptions={{ color: colorFor(s.timeUtilPct), fillColor: colorFor(s.timeUtilPct), fillOpacity: 0.6, weight: 2 }}
            >
              <Popup>
                <div className="text-sm">
                  <div className="font-semibold text-slate-900">{d.name}</div>
                  <div className="text-xs text-slate-500 mb-2">{d.code} · {d.city}</div>
                  <div className="grid grid-cols-2 gap-x-3 gap-y-1 text-xs">
                    <span className="text-slate-500">Beats</span>            <span className="font-semibold text-right">{d.beats.length}</span>
                    <span className="text-slate-500">Customers</span>        <span className="font-semibold text-right">{num(d.uniqueCustomers)}</span>
                    <span className="text-slate-500">Delivered</span>        <span className="font-semibold text-right">{num(s.delivered)}</span>
                    <span className="text-slate-500">Net Sale</span>         <span className="font-semibold text-right">{inr(s.netSaleValue)}</span>
                    <span className="text-slate-500">Time util</span>        <span className="font-semibold text-right">{pct(s.timeUtilPct, 1)}</span>
                  </div>
                  <Link to={`/distributor/${d.id}`} className="mt-2 inline-block text-brand-700 text-xs font-semibold hover:underline">
                    View details →
                  </Link>
                </div>
              </Popup>
            </CircleMarker>
          );
        })}

        {showBeats && distributors.map((d) =>
          d.beats.map((b) => (
            <CircleMarker
              key={b.id}
              center={[d.lat + b.latOffset, d.lng + b.lngOffset]}
              radius={5}
              pathOptions={{ color: '#1d4ed8', fillColor: '#60a5fa', fillOpacity: 0.85, weight: 1.5 }}
            >
              <Popup>
                <div className="text-xs">
                  <div className="font-semibold text-slate-900">{b.name}</div>
                  <div className="text-slate-500 mt-1">{num(b.customers)} customers · {num(b.retailAccounts)} retail accounts</div>
                </div>
              </Popup>
            </CircleMarker>
          ))
        )}
      </MapContainer>
    </div>
  );
}
