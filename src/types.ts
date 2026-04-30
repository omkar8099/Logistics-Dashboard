export type Role = 'super_admin' | 'distributor_admin' | 'itc_employee' | 'distributor_user';

export type Permission =
  | 'view_dashboard'
  | 'download_reports'
  | 'view_financial'
  | 'view_category'
  | 'drill_down'
  | 'manage_users'
  | 'manage_companies';

export const ROLE_LABEL: Record<Role, string> = {
  super_admin: 'Super Admin',
  distributor_admin: 'Distributor Admin',
  itc_employee: 'ITC Employee',
  distributor_user: 'Distributor User',
};

export const ROLE_SCOPE: Record<Role, string> = {
  super_admin: 'Platform (All Companies)',
  distributor_admin: 'Company (All Distributors)',
  itc_employee: 'Multi-Distributor',
  distributor_user: 'Single Distributor',
};

export interface Company {
  id: string;
  code: string;
  name: string;
  active: boolean;
  createdAt: string;
}

export interface AppUser {
  id: string;
  name: string;
  email: string;
  mobile: string;       // 10-digit Indian number, no country code
  role: Role;
  companyId?: string;
  assignedDistributorIds?: string[];
  distributorId?: string;
  createdAt: string;
  lastActive?: string;
  permissions: Permission[];
}

export type Region = 'North' | 'South' | 'East' | 'West' | 'Central';

export type VehicleType = '2W' | '1 Ton' | '2 Ton' | '3 Ton';

export type BusinessType = 'Distributor' | 'Super Distributor' | 'Stockist';

export type LogisticsDomain = 'B2B' | 'B2C';

export type ServiceType = 'Same Day' | 'Next Day' | 'Both';

export type OrderType = 'Sale' | 'Digital';

export type OrderStatus = 'Delivered' | 'In Planning' | 'Returned' | 'Partial Return' | 'Cancelled';

// Full ITC category labels — code + sequence + name as per master.
export type ProductCategory =
  | 'AT - 06 ATTA'
  | 'SX - 04 BINGO'
  | 'BI - 03 BISCUIT'
  | 'SI - 07 SPICES'
  | 'SA - 10 SALT'
  | 'TS - 15 TOILET SOAP'
  | 'CG - 01 CIGARETTE'
  | 'ND - 22 NOODLES'
  | 'CF - 05 CONFECTIONARY'
  | 'JU - 28 JUICES'
  | 'DF - 30 GHEE'
  | 'CH - 39 CHOCOLATES'
  | 'TA - 12 TALCUM POWDER'
  | 'HW - 27 HAND WASH'
  | 'FW - 23 FACE WASH'
  | 'DT - 24 DEODORANT'
  | 'FC - 41 FLOOR CLEANER'
  | 'YB - 99 YOGA BAR'
  | 'HS - 31 HAND SANITIZER'
  | 'AL - 29 ANTISEPTIC LIQUID'
  | 'AG - 17 AGARBATTI'
  | 'MT - 18 MATCHES'
  | 'BC - 50 BREAKFAST CEREALS';

export interface SLABuckets {
  t0: number;
  t1: number;
  t2plus: number;
}

export interface DailyOps {
  date: string;
  iso: string;
  trips: number;
  vehicles: number;
  totalKm: number;
  delivered: number;
  returned: number;
  returnedCancelled: number;
  returnedRetry: number;
  totalAttempt: number;
  netSaleValue: number;
  returnValue: number;
  totalNetSale: number;
  totalDeliveryWeight: number;
  vehicleVolCapacity: number;
  avgRunMin: number;
  avgRunHr: string;
  weightUtilPct: number;
  dpUtilPct: number;
  timeUtilPct: number;
  sla: SLABuckets;
}

export interface Beat {
  id: string;
  name: string;
  customers: number;
  retailAccounts: number;
  latOffset: number;
  lngOffset: number;
}

export interface Vehicle {
  id: string;
  type: VehicleType;
  trips: number;
  totalKm: number;
  utilizationPct: number;
  assignedBeat?: string;
}

export interface Distributor {
  id: string;
  companyId: string;
  code: string;
  name: string;
  city: string;
  state: string;
  region: Region;
  lat: number;
  lng: number;
  gpsEnabled: boolean;
  daily: DailyOps[];
  beats: Beat[];
  vehicles: Vehicle[];
  uniqueCustomers: number;
  retailAccounts: number;

  // Onboarding / admin fields
  active: boolean;
  contactPersonName?: string;
  phone?: string;
  email?: string;
  address?: string;
  businessType?: BusinessType;
  logisticsDomain?: LogisticsDomain;
  serviceType?: ServiceType;
  gstNumber?: string;
  panNumber?: string;
  defaultVehicleTypes?: VehicleType[];
  createdAt?: string;
}
