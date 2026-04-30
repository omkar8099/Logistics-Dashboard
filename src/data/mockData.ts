import type { Beat, BusinessType, DailyOps, Distributor, LogisticsDomain, Region, SLABuckets, ServiceType, Vehicle, VehicleType } from '../types';
import { REAL_DAILY } from './realData';

// Approximate state centroids for auto-plotting new distributors on the map.
export const STATE_COORDS: Record<string, { lat: number; lng: number; region: Region }> = {
  'Andhra Pradesh':   { lat: 15.9129, lng: 79.7400, region: 'South' },
  'Assam':            { lat: 26.2006, lng: 92.9376, region: 'East' },
  'Bihar':            { lat: 25.0961, lng: 85.3131, region: 'East' },
  'Chandigarh':       { lat: 30.7333, lng: 76.7794, region: 'North' },
  'Chhattisgarh':     { lat: 21.2787, lng: 81.8661, region: 'Central' },
  'Delhi':            { lat: 28.7041, lng: 77.1025, region: 'North' },
  'Goa':              { lat: 15.2993, lng: 74.1240, region: 'West' },
  'Gujarat':          { lat: 22.2587, lng: 71.1924, region: 'West' },
  'Haryana':          { lat: 29.0588, lng: 76.0856, region: 'North' },
  'Himachal Pradesh': { lat: 31.1048, lng: 77.1734, region: 'North' },
  'Jharkhand':        { lat: 23.6102, lng: 85.2799, region: 'East' },
  'Karnataka':        { lat: 15.3173, lng: 75.7139, region: 'South' },
  'Kerala':           { lat: 10.8505, lng: 76.2711, region: 'South' },
  'Madhya Pradesh':   { lat: 22.9734, lng: 78.6569, region: 'Central' },
  'Maharashtra':      { lat: 19.7515, lng: 75.7139, region: 'West' },
  'Odisha':           { lat: 20.9517, lng: 85.0985, region: 'East' },
  'Punjab':           { lat: 31.1471, lng: 75.3412, region: 'North' },
  'Rajasthan':        { lat: 27.0238, lng: 74.2179, region: 'North' },
  'Tamil Nadu':       { lat: 11.1271, lng: 78.6569, region: 'South' },
  'Telangana':        { lat: 18.1124, lng: 79.0193, region: 'South' },
  'Uttar Pradesh':    { lat: 26.8467, lng: 80.9462, region: 'North' },
  'Uttarakhand':      { lat: 30.0668, lng: 79.0193, region: 'North' },
  'West Bengal':      { lat: 22.9868, lng: 87.8550, region: 'East' },
};

export const STATE_CITIES: Record<string, string[]> = {
  'Delhi':          ['Delhi', 'New Delhi'],
  'Maharashtra':    ['Mumbai', 'Pune', 'Nagpur', 'Nashik', 'Aurangabad', 'Thane'],
  'Karnataka':      ['Bengaluru', 'Mysuru', 'Hubballi', 'Mangaluru'],
  'West Bengal':    ['Kolkata', 'Howrah', 'Siliguri'],
  'Telangana':      ['Hyderabad', 'Warangal', 'Nizamabad'],
  'Tamil Nadu':     ['Chennai', 'Coimbatore', 'Madurai', 'Tiruchirappalli'],
  'Gujarat':        ['Ahmedabad', 'Surat', 'Vadodara', 'Rajkot'],
  'Rajasthan':      ['Jaipur', 'Jodhpur', 'Udaipur', 'Kota'],
  'Uttar Pradesh':  ['Lucknow', 'Kanpur', 'Agra', 'Varanasi', 'Noida'],
  'Madhya Pradesh': ['Bhopal', 'Indore', 'Gwalior', 'Jabalpur'],
  'Bihar':          ['Patna', 'Gaya', 'Bhagalpur'],
  'Assam':          ['Guwahati', 'Dibrugarh'],
  'Kerala':         ['Kochi', 'Thiruvananthapuram', 'Kozhikode'],
  'Chandigarh':     ['Chandigarh'],
  'Punjab':         ['Ludhiana', 'Amritsar', 'Jalandhar'],
  'Haryana':        ['Gurugram', 'Faridabad', 'Panipat'],
  'Andhra Pradesh': ['Visakhapatnam', 'Vijayawada', 'Guntur'],
  'Odisha':         ['Bhubaneswar', 'Cuttack'],
  'Jharkhand':      ['Ranchi', 'Jamshedpur'],
  'Chhattisgarh':   ['Raipur', 'Bhilai'],
  'Goa':            ['Panaji', 'Margao'],
  'Uttarakhand':    ['Dehradun', 'Haridwar'],
  'Himachal Pradesh': ['Shimla'],
};

export function validateGst(gst?: string): boolean {
  if (!gst) return true;
  return /^\d{2}[A-Z]{5}\d{4}[A-Z]\d[A-Z][A-Z\d]$/i.test(gst.trim());
}
export function validatePan(pan?: string): boolean {
  if (!pan) return true;
  return /^[A-Z]{5}\d{4}[A-Z]$/i.test(pan.trim());
}
export function validatePhone(phone: string): boolean {
  return /^\d{10}$/.test(phone.replace(/\D/g, ''));
}

const rand = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min;
const randF = (min: number, max: number) => +(min + Math.random() * (max - min)).toFixed(2);

function minutesToHMS(min: number) {
  const totalSec = Math.round(min * 60);
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  return `${h}h ${m}m ${s}s`;
}

function deriveSLA(delivered: number, avgRunMin: number): SLABuckets {
  const t0Ratio = Math.max(0.45, Math.min(0.85, 0.85 - avgRunMin / 1500));
  const t1Ratio = 0.22;
  const t0 = Math.floor(delivered * t0Ratio);
  const t1 = Math.floor(delivered * t1Ratio);
  const t2plus = Math.max(0, delivered - t0 - t1);
  return { t0, t1, t2plus };
}

function synthesizeDaily(scaleFactor: number): DailyOps[] {
  return REAL_DAILY.map((r) => {
    const jitter = 0.85 + Math.random() * 0.3;
    const scale = scaleFactor * jitter;
    const trips = Math.max(1, Math.round(r.trips * (0.7 + Math.random() * 0.6)));
    const vehicles = Math.max(1, Math.min(trips, trips - rand(0, 1)));
    const delivered = Math.max(0, Math.round(r.delivered * scale));
    const returnedRate = (r.returned / Math.max(1, r.totalAttempt));
    const returned = Math.round(delivered * returnedRate * (0.6 + Math.random() * 0.8));
    const retryRate = r.totalAttempt ? r.returnedRetry / r.totalAttempt : 0;
    const returnedRetry = Math.round(returned * retryRate * (0.5 + Math.random()));
    const returnedCancelled = Math.max(0, returned - returnedRetry);
    const totalAttempt = delivered + returned;
    const netSaleValue = Math.round(r.netSaleValue * scale);
    const returnValue = Math.round(r.returnValue * scale * (0.6 + Math.random() * 0.8));
    const totalNetSale = netSaleValue + returnValue;
    const weight = Math.round(r.totalDeliveryWeight * scale);
    const capacity = Math.round(r.vehicleVolCapacity * (0.8 + Math.random() * 0.4));
    const avgRunMin = +(r.avgRunMin * (0.85 + Math.random() * 0.3)).toFixed(2);
    const totalKm = +(r.totalKm * scale).toFixed(2);
    const weightUtilPct = Math.min(115, Math.round((weight / Math.max(1, capacity)) * 100));
    const dpUtilPct = randF(35, 98);
    const timeUtilPct = Math.min(99, Math.round(avgRunMin / 4.8));
    return {
      date: r.date, iso: r.iso,
      trips, vehicles, totalKm,
      delivered, returned, returnedCancelled, returnedRetry, totalAttempt,
      netSaleValue, returnValue, totalNetSale,
      totalDeliveryWeight: weight, vehicleVolCapacity: capacity,
      avgRunMin, avgRunHr: minutesToHMS(avgRunMin),
      weightUtilPct, dpUtilPct, timeUtilPct,
      sla: deriveSLA(delivered, avgRunMin),
    };
  });
}

// Real Hyderabad-area beats from the ITC distributor master.
const BEAT_NAMES = [
  'COUNTER SALES..', '1ST LANCER MASS 1C', 'KHAIRTABAD GR2', 'KHAIRATABAD PRIME A',
  'KHAIRTABAD PRIME C', 'MS MAKTHA PRIME C', 'BANJARA HILLS PRIME 1B', '1ST LANCER PRIME 1B',
  'MANIKONDA PRIME 1C', 'ROAD 8 MASS 1C', 'BANJARA HILLS PRIME 1A', 'PIPE LINE MASS 1C',
  'DARGA MASS 1A', 'TOLICHOWKI CG2', 'BAPU GHAT MASS 1B', 'PREMNAGAR PRIME A',
  'RING ROAD PRIME 1A', '7 TOMBS MASS 1A', 'BANJARA HILLS MASS 1A', 'BANJARA HILLS PRIME 1C',
  'GOLCONDA PRIME 1A', 'PREM NAGAR PRIME B', 'PREM NAGAR PRIME C', 'RING ROAD PRIME 1C',
  'TOLICHOWKI MASS 1A', '7 TOMBS PRIME 1C', 'FILM NAGAR MASS 1C', 'PRASANTH NAGAR MASS 1C',
  'RING ROAD PRIME 1B', 'PIPE LINE MASS 1B', 'BAPU GHAT MASS 1A', 'PIPELINE CG2',
  '1STLANCER PRIME 1A', '7 TOMBS MASS 1C', 'BANJARA HILLS MASS 1B', 'PRASANTH NAGAR 2 GR2',
  'GOLCONDA PRIME 1B', 'KHAIRATABAD PRIME B', 'MS MAKTHA PRIME B', 'MANIKONDA PRIME 1B',
  '7 TOMBS PRIME 1B', 'TOLICHOWKI MASS 1B', 'YELLA REDDY GUDA PRIME B', '7 TOMBS PRIME 1A',
  'PANJAGUTTA PRIME B', 'PANJAGUTTA PRIME C', 'PANJAGUTTA GR2', 'DARGA MASS 1C',
  'FILM NAGAR MASS 1A', 'MANIKONDA PRIME 1A', 'BANJARA HILLS MASS 1C', 'ROAD 8 MASS 1A',
  'GOLCONDA MASS 1A', 'PIPE LINE MASS 1A', 'FILM NAGAR MASS 1B', 'MANIKONDA CG2.',
  'CHINTAL BASTI 1B', 'YELLAREDDY GUDA PRIME A', 'CHINTAL BASTI PRIME C', 'PRASANTH NAGAR MASS 1B',
  '1ST LANCER MASS 1A', 'DARGA CG2', 'GOLCONDA MASS 1B', '1ST LANCER PRIME 1C',
  '1STLANCER 1 GR2', 'SHAIKPET MASS 1C', 'TOLICHOWKI MASS 1C', 'PANJAGUTTA PRIME A',
  'CHINTAL BASTI GR2', 'SHAIKPET MASS 1A', 'NANDI NAGAR 1 GR2', 'YELLAREDDY GUDA PRIME C',
  'CHINTAL BASTI PRIME A', 'GOLCONDA PRIME 1C', 'BAPU GHAT MASS 1C', 'SHAIKPET MASS 1B',
  'YELLAREDDYGUDA GR2', 'PRASANTH NAGAR MASS 1A', 'MS MAKTHA PRIME A', 'HAKEMPET GR2',
  'PRASHANTHNAGAR GR2-1', 'ROAD 8 MASS 1B', 'PREM NAGAR GR2', '7 TOMBS MASS 1B',
  '1ST LANCER MASS 1B', 'GOLCONDA MASS 1C', '7 TOMBS 1 GR2', 'NBT NAGAR 1 GR2',
  '7 TOMBS 2 GR2', 'ROAD NO.14 CG2', 'RING ROAD GR2',
];

function generateBeats(distId: string, count: number): Beat[] {
  // Deterministic shuffle so each distributor gets a stable subset across renders
  const pool = [...BEAT_NAMES].sort(() => Math.random() - 0.5).slice(0, count);
  return pool.map((name, i) => ({
    id: `${distId}-B${String(i + 1).padStart(2, '0')}`,
    name,
    customers: rand(22, 85),
    retailAccounts: rand(14, 60),
    latOffset: (Math.random() - 0.5) * 0.35,
    lngOffset: (Math.random() - 0.5) * 0.35,
  }));
}

const STATE_CODES: Record<string, string> = {
  Delhi: 'DL', Maharashtra: 'MH', Karnataka: 'KA', 'West Bengal': 'WB',
  Telangana: 'TS', 'Tamil Nadu': 'TN', Gujarat: 'GJ', Rajasthan: 'RJ',
  'Uttar Pradesh': 'UP', 'Madhya Pradesh': 'MP', Bihar: 'BR', Assam: 'AS',
  Kerala: 'KL', Chandigarh: 'CH',
};

const LETTERS = 'ABCDEFGHJKLMNPQRSTUVWXYZ';

function vehicleId(stateCode: string, district: number): string {
  const dd = String(district).padStart(2, '0');
  const l1 = LETTERS[rand(0, LETTERS.length - 1)];
  const l2 = LETTERS[rand(0, LETTERS.length - 1)];
  const num = String(rand(1000, 9999));
  return `${stateCode}${dd}${l1}${l2}${num}`;
}

const VEHICLE_WEIGHTS: Array<{ type: VehicleType; weight: number }> = [
  { type: '2W',    weight: 35 },
  { type: '1 Ton', weight: 30 },
  { type: '2 Ton', weight: 25 },
  { type: '3 Ton', weight: 10 },
];

function pickVehicleType(): VehicleType {
  const total = VEHICLE_WEIGHTS.reduce((s, v) => s + v.weight, 0);
  let r = Math.random() * total;
  for (const v of VEHICLE_WEIGHTS) {
    if (r < v.weight) return v.type;
    r -= v.weight;
  }
  return '2W';
}

function generateVehicles(state: string, totalCount: number, beats: Beat[], avgUtil: number): Vehicle[] {
  const stateCode = STATE_CODES[state] ?? 'XX';
  const district = rand(1, 18);
  return Array.from({ length: totalCount }, () => {
    const type = pickVehicleType();
    const util = Math.max(15, Math.min(99, Math.round(avgUtil + (Math.random() - 0.5) * 35)));
    const beat = beats[rand(0, beats.length - 1)];
    return {
      id: vehicleId(stateCode, district),
      type,
      trips: rand(8, 42),
      totalKm: rand(120, 680),
      utilizationPct: util,
      assignedBeat: beat?.name,
    };
  });
}

const seed: Array<Omit<Distributor, 'daily' | 'beats' | 'vehicles' | 'uniqueCustomers' | 'retailAccounts' | 'active' | 'businessType' | 'logisticsDomain' | 'serviceType' | 'defaultVehicleTypes' | 'contactPersonName' | 'phone' | 'email' | 'address' | 'gstNumber' | 'panNumber' | 'createdAt'> & { scale: number; beatCount: number; vehicleCount: number }> = [
  { id: 'd01', companyId: 'co_itc', code: 'ITC-DEL-01', name: 'Delhi North Distributor', city: 'Delhi',      state: 'Delhi',         region: 'North',   lat: 28.7041, lng: 77.1025, gpsEnabled: true,  scale: 1.00, beatCount: 12, vehicleCount: 28 },
  { id: 'd02', companyId: 'co_itc', code: 'ITC-MUM-02', name: 'Mumbai West Distributor', city: 'Mumbai',      state: 'Maharashtra',   region: 'West',    lat: 19.0760, lng: 72.8777, gpsEnabled: true,  scale: 1.35, beatCount: 14, vehicleCount: 34 },
  { id: 'd03', companyId: 'co_itc', code: 'ITC-BLR-03', name: 'Bengaluru Central',       city: 'Bengaluru',   state: 'Karnataka',     region: 'South',   lat: 12.9716, lng: 77.5946, gpsEnabled: true,  scale: 1.10, beatCount: 11, vehicleCount: 24 },
  { id: 'd04', companyId: 'co_itc', code: 'ITC-KOL-04', name: 'Kolkata East',            city: 'Kolkata',     state: 'West Bengal',   region: 'East',    lat: 22.5726, lng: 88.3639, gpsEnabled: true,  scale: 0.85, beatCount: 10, vehicleCount: 22 },
  { id: 'd05', companyId: 'co_itc', code: 'ITC-HYD-05', name: 'Hyderabad Metro',         city: 'Hyderabad',   state: 'Telangana',     region: 'South',   lat: 17.3850, lng: 78.4867, gpsEnabled: true,  scale: 1.05, beatCount: 32, vehicleCount: 26 },
  { id: 'd06', companyId: 'co_itc', code: 'ITC-CHE-06', name: 'Chennai Coastal',         city: 'Chennai',     state: 'Tamil Nadu',    region: 'South',   lat: 13.0827, lng: 80.2707, gpsEnabled: true,  scale: 0.95, beatCount: 10, vehicleCount: 22 },
  { id: 'd07', companyId: 'co_itc', code: 'ITC-AHM-07', name: 'Ahmedabad Hub',           city: 'Ahmedabad',   state: 'Gujarat',       region: 'West',    lat: 23.0225, lng: 72.5714, gpsEnabled: true,  scale: 0.80, beatCount: 9,  vehicleCount: 20 },
  { id: 'd08', companyId: 'co_itc', code: 'ITC-PUN-08', name: 'Pune Depot',              city: 'Pune',        state: 'Maharashtra',   region: 'West',    lat: 18.5204, lng: 73.8567, gpsEnabled: true,  scale: 0.70, beatCount: 8,  vehicleCount: 18 },
  { id: 'd09', companyId: 'co_itc', code: 'ITC-JAI-09', name: 'Jaipur Central',          city: 'Jaipur',      state: 'Rajasthan',     region: 'North',   lat: 26.9124, lng: 75.7873, gpsEnabled: false, scale: 0.65, beatCount: 7,  vehicleCount: 16 },
  { id: 'd10', companyId: 'co_itc', code: 'ITC-LKO-10', name: 'Lucknow Distributor',     city: 'Lucknow',     state: 'Uttar Pradesh', region: 'North',   lat: 26.8467, lng: 80.9462, gpsEnabled: true,  scale: 0.75, beatCount: 9,  vehicleCount: 19 },
  { id: 'd11', companyId: 'co_itc', code: 'ITC-BHO-11', name: 'Bhopal Central',          city: 'Bhopal',      state: 'Madhya Pradesh',region: 'Central', lat: 23.2599, lng: 77.4126, gpsEnabled: false, scale: 0.55, beatCount: 6,  vehicleCount: 14 },
  { id: 'd12', companyId: 'co_itc', code: 'ITC-IND-12', name: 'Indore Hub',              city: 'Indore',      state: 'Madhya Pradesh',region: 'Central', lat: 22.7196, lng: 75.8577, gpsEnabled: true,  scale: 0.70, beatCount: 8,  vehicleCount: 17 },
  { id: 'd13', companyId: 'co_itc', code: 'ITC-NAG-13', name: 'Nagpur Zone',             city: 'Nagpur',      state: 'Maharashtra',   region: 'Central', lat: 21.1458, lng: 79.0882, gpsEnabled: true,  scale: 0.60, beatCount: 7,  vehicleCount: 15 },
  { id: 'd14', companyId: 'co_itc', code: 'ITC-PAT-14', name: 'Patna East',              city: 'Patna',       state: 'Bihar',         region: 'East',    lat: 25.5941, lng: 85.1376, gpsEnabled: false, scale: 0.50, beatCount: 6,  vehicleCount: 13 },
  { id: 'd15', companyId: 'co_itc', code: 'ITC-GUW-15', name: 'Guwahati NE',             city: 'Guwahati',    state: 'Assam',         region: 'East',    lat: 26.1445, lng: 91.7362, gpsEnabled: true,  scale: 0.45, beatCount: 5,  vehicleCount: 11 },
  { id: 'd16', companyId: 'co_itc', code: 'ITC-KOC-16', name: 'Kochi Coastal',           city: 'Kochi',       state: 'Kerala',        region: 'South',   lat: 9.9312,  lng: 76.2673, gpsEnabled: true,  scale: 0.60, beatCount: 7,  vehicleCount: 15 },
  { id: 'd17', companyId: 'co_itc', code: 'ITC-CHA-17', name: 'Chandigarh North',        city: 'Chandigarh',  state: 'Chandigarh',    region: 'North',   lat: 30.7333, lng: 76.7794, gpsEnabled: true,  scale: 0.50, beatCount: 6,  vehicleCount: 13 },
  // HUL distributors — for multi-tenant Super Admin demo
  { id: 'h01', companyId: 'co_hul', code: 'HUL-MUM-01', name: 'HUL Mumbai Metro',        city: 'Mumbai',      state: 'Maharashtra',   region: 'West',    lat: 19.1136, lng: 72.8697, gpsEnabled: true,  scale: 1.20, beatCount: 13, vehicleCount: 30 },
  { id: 'h02', companyId: 'co_hul', code: 'HUL-BLR-02', name: 'HUL Bengaluru South',     city: 'Bengaluru',   state: 'Karnataka',     region: 'South',   lat: 12.9279, lng: 77.6271, gpsEnabled: true,  scale: 1.00, beatCount: 10, vehicleCount: 22 },
  { id: 'h03', companyId: 'co_hul', code: 'HUL-DEL-03', name: 'HUL Delhi South',         city: 'Delhi',       state: 'Delhi',         region: 'North',   lat: 28.5355, lng: 77.2410, gpsEnabled: true,  scale: 0.95, beatCount: 11, vehicleCount: 24 },
];

export const distributors: Distributor[] = seed.map((s, idx) => {
  const daily = idx === 0 ? [...REAL_DAILY] : synthesizeDaily(s.scale);
  const beats = generateBeats(s.id, s.beatCount);
  const avgUtil = daily.reduce((sum, d) => sum + d.timeUtilPct, 0) / daily.length;
  const vehicles = generateVehicles(s.state, s.vehicleCount, beats, avgUtil);
  const uniqueCustomers = beats.reduce((sum, b) => sum + b.customers, 0);
  const retailAccounts = beats.reduce((sum, b) => sum + b.retailAccounts, 0);
  return {
    id: s.id, companyId: s.companyId, code: s.code, name: s.name, city: s.city, state: s.state,
    region: s.region, lat: s.lat, lng: s.lng, gpsEnabled: s.gpsEnabled,
    daily, beats, vehicles, uniqueCustomers, retailAccounts,
    active: true,
    businessType: 'Distributor',
    logisticsDomain: 'B2B',
    serviceType: 'Both',
    defaultVehicleTypes: ['2W', '1 Ton', '2 Ton'],
    contactPersonName: `${s.name.split(' ')[0]} Ops Lead`,
    phone: `98${Math.floor(10000000 + Math.random() * 89999999)}`.slice(0, 10),
    createdAt: '2024-06-01',
  };
});

// ---- Mutations for the distributor store --------------------------------

export interface CreateDistributorInput {
  companyId: string;
  name: string;
  contactPersonName: string;
  phone: string;
  email?: string;
  businessType: BusinessType;
  logisticsDomain: LogisticsDomain;
  region: Region;
  state: string;
  city: string;
  address?: string;
  beatNames: string[];
  gstNumber?: string;
  panNumber?: string;
  defaultVehicleTypes: VehicleType[];
  serviceType: ServiceType;
  active: boolean;
}

let nextNewIdx = 100;

export function addDistributor(input: CreateDistributorInput): Distributor {
  const id = `d${String(nextNewIdx++).padStart(3, '0')}`;
  const companyCode = companyCodeFor(input.companyId);
  const cityCode = input.city.slice(0, 3).toUpperCase();
  const code = `${companyCode}-${cityCode}-${String(nextNewIdx - 1).padStart(2, '0')}`;
  const coords = STATE_COORDS[input.state] ?? { lat: 22.5, lng: 80, region: input.region };

  // Last 7 days of synthetic starter daily rows (so the dashboard isn't empty)
  const daily = synthesizeDaily(0.6).slice(-7);

  // Build beats from the names provided
  const beats: Beat[] = input.beatNames.slice(0, 30).map((name, i) => ({
    id: `${id}-B${String(i + 1).padStart(2, '0')}`,
    name: name.trim(),
    customers: 20 + Math.floor(Math.random() * 60),
    retailAccounts: 12 + Math.floor(Math.random() * 45),
    latOffset: (Math.random() - 0.5) * 0.35,
    lngOffset: (Math.random() - 0.5) * 0.35,
  }));

  // Vehicles default to 4-8 vehicles across the chosen types
  const vehicleCount = Math.max(4, Math.min(20, beats.length + 3));
  const vehicles = generateVehiclesOfTypes(input.state, vehicleCount, beats, 70, input.defaultVehicleTypes);

  const uniqueCustomers = beats.reduce((s, b) => s + b.customers, 0);
  const retailAccounts = beats.reduce((s, b) => s + b.retailAccounts, 0);

  const d: Distributor = {
    id, companyId: input.companyId, code, name: input.name,
    city: input.city, state: input.state, region: input.region,
    lat: coords.lat + (Math.random() - 0.5) * 0.4,
    lng: coords.lng + (Math.random() - 0.5) * 0.4,
    gpsEnabled: true,
    daily, beats, vehicles, uniqueCustomers, retailAccounts,
    active: input.active,
    contactPersonName: input.contactPersonName,
    phone: input.phone,
    email: input.email,
    address: input.address,
    businessType: input.businessType,
    logisticsDomain: input.logisticsDomain,
    serviceType: input.serviceType,
    gstNumber: input.gstNumber,
    panNumber: input.panNumber,
    defaultVehicleTypes: input.defaultVehicleTypes,
    createdAt: new Date().toISOString().slice(0, 10),
  };
  distributors.push(d);
  return d;
}

export function updateDistributor(id: string, patch: Partial<Distributor>): Distributor | undefined {
  const d = distributors.find((x) => x.id === id);
  if (!d) return undefined;
  Object.assign(d, patch);
  return d;
}

export function setDistributorActive(id: string, active: boolean): void {
  const d = distributors.find((x) => x.id === id);
  if (d) d.active = active;
}

function companyCodeFor(companyId: string): string {
  // Keep in sync with companies.ts codes (ITC / HUL / …)
  if (companyId === 'co_itc') return 'ITC';
  if (companyId === 'co_hul') return 'HUL';
  return companyId.replace(/^co_/, '').toUpperCase().slice(0, 4);
}

function generateVehiclesOfTypes(state: string, totalCount: number, beats: Beat[], avgUtil: number, allowedTypes: VehicleType[]): Vehicle[] {
  const stateCode = STATE_CODES[state] ?? 'XX';
  const district = rand(1, 18);
  const types = allowedTypes.length ? allowedTypes : ['2W', '1 Ton', '2 Ton', '3 Ton'] as VehicleType[];
  return Array.from({ length: totalCount }, () => {
    const type = types[rand(0, types.length - 1)];
    const util = Math.max(15, Math.min(99, Math.round(avgUtil + (Math.random() - 0.5) * 35)));
    const beat = beats[rand(0, Math.max(0, beats.length - 1))];
    return {
      id: vehicleId(stateCode, district),
      type,
      trips: rand(8, 42),
      totalKm: rand(120, 680),
      utilizationPct: util,
      assignedBeat: beat?.name,
    };
  });
}

export const regions: Region[] = ['North', 'South', 'East', 'West', 'Central'];

export function aggregateDaily(ds: Distributor[]): DailyOps[] {
  const map = new Map<string, DailyOps>();
  for (const dist of ds) {
    for (const d of dist.daily) {
      const cur = map.get(d.iso);
      if (!cur) {
        map.set(d.iso, { ...d, sla: { ...d.sla } });
      } else {
        cur.trips += d.trips;
        cur.vehicles += d.vehicles;
        cur.totalKm += d.totalKm;
        cur.delivered += d.delivered;
        cur.returned += d.returned;
        cur.returnedCancelled += d.returnedCancelled;
        cur.returnedRetry += d.returnedRetry;
        cur.totalAttempt += d.totalAttempt;
        cur.netSaleValue += d.netSaleValue;
        cur.returnValue += d.returnValue;
        cur.totalNetSale += d.totalNetSale;
        cur.totalDeliveryWeight += d.totalDeliveryWeight;
        cur.vehicleVolCapacity += d.vehicleVolCapacity;
        cur.avgRunMin = (cur.avgRunMin + d.avgRunMin) / 2;
        cur.weightUtilPct = Math.round((cur.totalDeliveryWeight / Math.max(1, cur.vehicleVolCapacity)) * 100);
        cur.dpUtilPct = +((cur.dpUtilPct + d.dpUtilPct) / 2).toFixed(2);
        cur.timeUtilPct = +((cur.timeUtilPct + d.timeUtilPct) / 2).toFixed(2);
        cur.sla.t0 += d.sla.t0;
        cur.sla.t1 += d.sla.t1;
        cur.sla.t2plus += d.sla.t2plus;
      }
    }
  }
  return Array.from(map.values()).sort((a, b) => a.iso.localeCompare(b.iso));
}

export function summarize(rows: DailyOps[]) {
  if (rows.length === 0) {
    return { trips: 0, vehicles: 0, totalKm: 0, delivered: 0, returned: 0, returnedCancelled: 0, returnedRetry: 0, totalAttempt: 0, netSaleValue: 0, returnValue: 0, totalNetSale: 0, totalDeliveryWeight: 0, vehicleVolCapacity: 0, avgRunMin: 0, weightUtilPct: 0, dpUtilPct: 0, timeUtilPct: 0, sla: { t0: 0, t1: 0, t2plus: 0 } };
  }
  const acc = rows.reduce((s, r) => ({
    trips: s.trips + r.trips,
    vehicles: s.vehicles + r.vehicles,
    totalKm: s.totalKm + r.totalKm,
    delivered: s.delivered + r.delivered,
    returned: s.returned + r.returned,
    returnedCancelled: s.returnedCancelled + r.returnedCancelled,
    returnedRetry: s.returnedRetry + r.returnedRetry,
    totalAttempt: s.totalAttempt + r.totalAttempt,
    netSaleValue: s.netSaleValue + r.netSaleValue,
    returnValue: s.returnValue + r.returnValue,
    totalNetSale: s.totalNetSale + r.totalNetSale,
    totalDeliveryWeight: s.totalDeliveryWeight + r.totalDeliveryWeight,
    vehicleVolCapacity: s.vehicleVolCapacity + r.vehicleVolCapacity,
    avgRunMinSum: s.avgRunMinSum + r.avgRunMin,
    weightUtilSum: s.weightUtilSum + r.weightUtilPct,
    dpUtilSum: s.dpUtilSum + r.dpUtilPct,
    timeUtilSum: s.timeUtilSum + r.timeUtilPct,
    t0: s.t0 + r.sla.t0,
    t1: s.t1 + r.sla.t1,
    t2plus: s.t2plus + r.sla.t2plus,
  }), { trips: 0, vehicles: 0, totalKm: 0, delivered: 0, returned: 0, returnedCancelled: 0, returnedRetry: 0, totalAttempt: 0, netSaleValue: 0, returnValue: 0, totalNetSale: 0, totalDeliveryWeight: 0, vehicleVolCapacity: 0, avgRunMinSum: 0, weightUtilSum: 0, dpUtilSum: 0, timeUtilSum: 0, t0: 0, t1: 0, t2plus: 0 });
  return {
    ...acc,
    avgRunMin: +(acc.avgRunMinSum / rows.length).toFixed(2),
    weightUtilPct: +(acc.weightUtilSum / rows.length).toFixed(2),
    dpUtilPct: +(acc.dpUtilSum / rows.length).toFixed(2),
    timeUtilPct: +(acc.timeUtilSum / rows.length).toFixed(2),
    sla: { t0: acc.t0, t1: acc.t1, t2plus: acc.t2plus },
  };
}

// Scale a distributor's daily rows proportionally for a beat filter.
export function scaleDailyForBeat(rows: DailyOps[], fraction: number): DailyOps[] {
  if (fraction >= 1) return rows;
  return rows.map((r) => ({
    ...r,
    trips: Math.max(1, Math.round(r.trips * fraction)),
    vehicles: Math.max(1, Math.round(r.vehicles * fraction)),
    totalKm: +(r.totalKm * fraction).toFixed(2),
    delivered: Math.round(r.delivered * fraction),
    returned: Math.round(r.returned * fraction),
    returnedCancelled: Math.round(r.returnedCancelled * fraction),
    returnedRetry: Math.round(r.returnedRetry * fraction),
    totalAttempt: Math.round(r.totalAttempt * fraction),
    netSaleValue: Math.round(r.netSaleValue * fraction),
    returnValue: Math.round(r.returnValue * fraction),
    totalNetSale: Math.round(r.totalNetSale * fraction),
    totalDeliveryWeight: Math.round(r.totalDeliveryWeight * fraction),
    sla: {
      t0: Math.round(r.sla.t0 * fraction),
      t1: Math.round(r.sla.t1 * fraction),
      t2plus: Math.round(r.sla.t2plus * fraction),
    },
  }));
}
