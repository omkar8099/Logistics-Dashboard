import type { DailyOps, SLABuckets } from '../types';

// SLA buckets are derived from delivered count + avg run time.
// Source sheet does not carry order timestamps, so this is an estimate labeled as such in the UI.
function deriveSLA(delivered: number, avgRunMin: number): SLABuckets {
  // Longer run-times → worse same-day performance.
  const t0Ratio = Math.max(0.45, Math.min(0.85, 0.85 - avgRunMin / 1500));
  const t1Ratio = 0.22;
  const t0 = Math.floor(delivered * t0Ratio);
  const t1 = Math.floor(delivered * t1Ratio);
  const t2plus = Math.max(0, delivered - t0 - t1);
  return { t0, t1, t2plus };
}

interface RawRow {
  date: string; iso: string; trips: number; vehicles: number; totalKm: number;
  delivered: number; returned: number; returnedCancelled: number; returnedRetry: number; totalAttempt: number;
  netSaleValue: number; returnValue: number; totalNetSale: number;
  totalDeliveryWeight: number; vehicleVolCapacity: number;
  avgRunMin: number; avgRunHr: string;
  weightUtilPct: number; dpUtilPct: number; timeUtilPct: number;
}

const RAW_ROWS: RawRow[] = [
  { date: '01/04/2026', iso: '2026-04-01', trips: 7, vehicles: 6, totalKm: 176.60, delivered: 104, returned: 13, returnedCancelled: 13, returnedRetry: 0, totalAttempt: 117, netSaleValue: 557846, returnValue: 19824,  totalNetSale: 577669, totalDeliveryWeight: 8075,     vehicleVolCapacity: 15874,    avgRunMin: 326.52, avgRunHr: '5h 26m 31s', weightUtilPct: 51,   dpUtilPct: 66.86, timeUtilPct: 63.77 },
  { date: '02/04/2026', iso: '2026-04-02', trips: 5, vehicles: 5, totalKm: 66.11,  delivered: 59,  returned: 1,  returnedCancelled: 1,  returnedRetry: 0, totalAttempt: 60,  netSaleValue: 634810, returnValue: 1086,   totalNetSale: 635896, totalDeliveryWeight: 12492,    vehicleVolCapacity: 14874,    avgRunMin: 312.31, avgRunHr: '5h 12m 18s', weightUtilPct: 84,   dpUtilPct: 48.00, timeUtilPct: 61.00 },
  { date: '03/04/2026', iso: '2026-04-03', trips: 5, vehicles: 5, totalKm: 96.07,  delivered: 72,  returned: 3,  returnedCancelled: 3,  returnedRetry: 0, totalAttempt: 75,  netSaleValue: 313882, returnValue: 9500,   totalNetSale: 323382, totalDeliveryWeight: 4755,     vehicleVolCapacity: 14659,    avgRunMin: 405.13, avgRunHr: '6h 45m 8s',  weightUtilPct: 32,   dpUtilPct: 60.00, timeUtilPct: 79.13 },
  { date: '04/04/2026', iso: '2026-04-04', trips: 5, vehicles: 5, totalKm: 127.95, delivered: 86,  returned: 6,  returnedCancelled: 6,  returnedRetry: 0, totalAttempt: 92,  netSaleValue: 546602, returnValue: 8250,   totalNetSale: 554852, totalDeliveryWeight: 9380,     vehicleVolCapacity: 14874,    avgRunMin: 426.01, avgRunHr: '7h 6m 0s',   weightUtilPct: 63,   dpUtilPct: 61.33, timeUtilPct: 83.20 },
  { date: '06/04/2026', iso: '2026-04-06', trips: 3, vehicles: 3, totalKm: 123.47, delivered: 37,  returned: 21, returnedCancelled: 21, returnedRetry: 0, totalAttempt: 58,  netSaleValue: 313616, returnValue: 46317,  totalNetSale: 359933, totalDeliveryWeight: 3696,     vehicleVolCapacity: 12455,    avgRunMin: 465.76, avgRunHr: '7h 45m 46s', weightUtilPct: 30,   dpUtilPct: 77.33, timeUtilPct: 90.97 },
  { date: '07/04/2026', iso: '2026-04-07', trips: 6, vehicles: 6, totalKm: 258.65, delivered: 95,  returned: 21, returnedCancelled: 14, returnedRetry: 7, totalAttempt: 116, netSaleValue: 453962, returnValue: 57039,  totalNetSale: 511001, totalDeliveryWeight: 9222,     vehicleVolCapacity: 16884,    avgRunMin: 436.56, avgRunHr: '7h 16m 34s', weightUtilPct: 55,   dpUtilPct: 77.33, timeUtilPct: 85.27 },
  { date: '08/04/2026', iso: '2026-04-08', trips: 5, vehicles: 5, totalKm: 89.20,  delivered: 92,  returned: 20, returnedCancelled: 20, returnedRetry: 0, totalAttempt: 112, netSaleValue: 278712, returnValue: 35554,  totalNetSale: 314266, totalDeliveryWeight: 4514,     vehicleVolCapacity: 5634,     avgRunMin: 445.20, avgRunHr: '7h 25m 12s', weightUtilPct: 80,   dpUtilPct: 89.60, timeUtilPct: 86.95 },
  { date: '09/04/2026', iso: '2026-04-09', trips: 6, vehicles: 6, totalKm: 113.48, delivered: 94,  returned: 3,  returnedCancelled: 3,  returnedRetry: 0, totalAttempt: 97,  netSaleValue: 364697, returnValue: 4097,   totalNetSale: 368794, totalDeliveryWeight: 6967,     vehicleVolCapacity: 17884,    avgRunMin: 427.69, avgRunHr: '7h 7m 42s',  weightUtilPct: 39,   dpUtilPct: 64.67, timeUtilPct: 83.53 },
  { date: '10/04/2026', iso: '2026-04-10', trips: 5, vehicles: 5, totalKm: 128.05, delivered: 102, returned: 13, returnedCancelled: 13, returnedRetry: 0, totalAttempt: 115, netSaleValue: 229363, returnValue: 56814,  totalNetSale: 286177, totalDeliveryWeight: 4141,     vehicleVolCapacity: 5311,     avgRunMin: 473.30, avgRunHr: '7h 53m 18s', weightUtilPct: 78,   dpUtilPct: 92.00, timeUtilPct: 92.44 },
  { date: '11/04/2026', iso: '2026-04-11', trips: 3, vehicles: 3, totalKm: 219.34, delivered: 61,  returned: 14, returnedCancelled: 14, returnedRetry: 0, totalAttempt: 75,  netSaleValue: 188671, returnValue: 23639,  totalNetSale: 212310, totalDeliveryWeight: 3562,     vehicleVolCapacity: 3538,     avgRunMin: 508.33, avgRunHr: '8h 28m 20s', weightUtilPct: 101,  dpUtilPct: 100.00, timeUtilPct: 99.28 },
  { date: '13/04/2026', iso: '2026-04-13', trips: 4, vehicles: 4, totalKm: 153.25, delivered: 72,  returned: 24, returnedCancelled: 24, returnedRetry: 0, totalAttempt: 96,  netSaleValue: 235345, returnValue: 27273,  totalNetSale: 262619, totalDeliveryWeight: 4206,     vehicleVolCapacity: 4634,     avgRunMin: 459.83, avgRunHr: '7h 39m 50s', weightUtilPct: 91,   dpUtilPct: 96.00, timeUtilPct: 89.81 },
  { date: '14/04/2026', iso: '2026-04-14', trips: 5, vehicles: 5, totalKm: 150.13, delivered: 86,  returned: 16, returnedCancelled: 16, returnedRetry: 0, totalAttempt: 102, netSaleValue: 334423, returnValue: 27789,  totalNetSale: 362212, totalDeliveryWeight: 5596,     vehicleVolCapacity: 16561,    avgRunMin: 390.59, avgRunHr: '6h 30m 35s', weightUtilPct: 34,   dpUtilPct: 81.60, timeUtilPct: 76.29 },
  { date: '15/04/2026', iso: '2026-04-15', trips: 5, vehicles: 5, totalKm: 111.65, delivered: 56,  returned: 9,  returnedCancelled: 9,  returnedRetry: 0, totalAttempt: 65,  netSaleValue: 355726, returnValue: 14630,  totalNetSale: 370356, totalDeliveryWeight: 6010,     vehicleVolCapacity: 16669,    avgRunMin: 334.71, avgRunHr: '5h 34m 43s', weightUtilPct: 36,   dpUtilPct: 52.00, timeUtilPct: 65.37 },
  { date: '16/04/2026', iso: '2026-04-16', trips: 6, vehicles: 6, totalKm: 127.33, delivered: 106, returned: 9,  returnedCancelled: 9,  returnedRetry: 0, totalAttempt: 115, netSaleValue: 424802, returnValue: 22227,  totalNetSale: 447029, totalDeliveryWeight: 8876,     vehicleVolCapacity: 17884,    avgRunMin: 396.05, avgRunHr: '6h 36m 3s',  weightUtilPct: 50,   dpUtilPct: 76.67, timeUtilPct: 77.35 },
  { date: '17/04/2026', iso: '2026-04-17', trips: 5, vehicles: 5, totalKm: 90.81,  delivered: 53,  returned: 3,  returnedCancelled: 3,  returnedRetry: 0, totalAttempt: 56,  netSaleValue: 233989, returnValue: 5487,   totalNetSale: 239476, totalDeliveryWeight: 5378,     vehicleVolCapacity: 16561,    avgRunMin: 348.22, avgRunHr: '5h 48m 13s', weightUtilPct: 32,   dpUtilPct: 44.80, timeUtilPct: 68.01 },
  { date: '18/04/2026', iso: '2026-04-18', trips: 7, vehicles: 6, totalKm: 219.82, delivered: 132, returned: 12, returnedCancelled: 12, returnedRetry: 0, totalAttempt: 144, netSaleValue: 390760, returnValue: 28895,  totalNetSale: 419655, totalDeliveryWeight: 6821,     vehicleVolCapacity: 17884,    avgRunMin: 373.03, avgRunHr: '6h 13m 2s',  weightUtilPct: 38,   dpUtilPct: 82.29, timeUtilPct: 72.86 },
  { date: '20/04/2026', iso: '2026-04-20', trips: 5, vehicles: 5, totalKm: 126.05, delivered: 80,  returned: 9,  returnedCancelled: 9,  returnedRetry: 0, totalAttempt: 89,  netSaleValue: 253158.87, returnValue: 14676.10, totalNetSale: 267834.97, totalDeliveryWeight: 5118.49, vehicleVolCapacity: 16560.90, avgRunMin: 357.19, avgRunHr: '5h 57m 11s', weightUtilPct: 31,   dpUtilPct: 71.20, timeUtilPct: 69.76 },
];

export const REAL_DAILY: DailyOps[] = RAW_ROWS.map((r) => ({
  ...r,
  sla: deriveSLA(r.delivered, r.avgRunMin),
}));
