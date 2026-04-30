import type { AppUser, Company, Permission, Role } from '../types';

export const companies: Company[] = [
  { id: 'co_itc', code: 'ITC', name: 'ITC Limited',              active: true,  createdAt: '2024-01-15' },
  { id: 'co_hul', code: 'HUL', name: 'Hindustan Unilever',       active: true,  createdAt: '2025-08-03' },
];

export const DEFAULT_PERMISSIONS: Record<Role, Permission[]> = {
  super_admin: ['view_dashboard', 'download_reports', 'view_financial', 'view_category', 'drill_down', 'manage_users', 'manage_companies'],
  distributor_admin: ['view_dashboard', 'download_reports', 'view_financial', 'view_category', 'drill_down', 'manage_users'],
  itc_employee: ['view_dashboard', 'download_reports', 'view_financial', 'view_category', 'drill_down'],
  distributor_user: ['view_dashboard', 'drill_down'],
};

// Seed users — one per role for demo purposes.
// These are a suggested starter set; Distributor Admins can add more via the Users page.
export const seedUsers: AppUser[] = [
  {
    id: 'u_super',
    name: 'Priya Sharma',
    email: 'priya.sharma@qwipo.com',
    mobile: '9876500001',
    role: 'super_admin',
    createdAt: '2024-01-15',
    lastActive: '2026-04-20',
    permissions: DEFAULT_PERMISSIONS.super_admin,
  },
  {
    id: 'u_itc_admin',
    name: 'Rakesh Mehta',
    email: 'rakesh.mehta@itc.in',
    mobile: '9876500002',
    role: 'distributor_admin',
    companyId: 'co_itc',
    createdAt: '2024-02-10',
    lastActive: '2026-04-20',
    permissions: DEFAULT_PERMISSIONS.distributor_admin,
  },
  {
    id: 'u_hul_admin',
    name: 'Anjali Nair',
    email: 'anjali.nair@hul.co.in',
    mobile: '9876500003',
    role: 'distributor_admin',
    companyId: 'co_hul',
    createdAt: '2025-08-15',
    lastActive: '2026-04-19',
    permissions: DEFAULT_PERMISSIONS.distributor_admin,
  },
  {
    id: 'u_itc_north',
    name: 'Vikram Singh',
    email: 'vikram.singh@itc.in',
    mobile: '9876500004',
    role: 'itc_employee',
    companyId: 'co_itc',
    assignedDistributorIds: ['d01', 'd09', 'd10', 'd17'],
    createdAt: '2024-03-22',
    lastActive: '2026-04-20',
    permissions: DEFAULT_PERMISSIONS.itc_employee,
  },
  {
    id: 'u_itc_south',
    name: 'Meena Krishnan',
    email: 'meena.krishnan@itc.in',
    mobile: '9876500005',
    role: 'itc_employee',
    companyId: 'co_itc',
    assignedDistributorIds: ['d03', 'd05', 'd06', 'd16'],
    createdAt: '2024-04-08',
    lastActive: '2026-04-20',
    permissions: DEFAULT_PERMISSIONS.itc_employee,
  },
  {
    id: 'u_del_ops',
    name: 'Delhi Ops Lead',
    email: 'delhi.ops@itc-dist.in',
    mobile: '9876500006',
    role: 'distributor_user',
    companyId: 'co_itc',
    distributorId: 'd01',
    createdAt: '2024-06-01',
    lastActive: '2026-04-20',
    permissions: DEFAULT_PERMISSIONS.distributor_user,
  },
  {
    id: 'u_mum_ops',
    name: 'Mumbai Ops Lead',
    email: 'mumbai.ops@itc-dist.in',
    mobile: '9876500007',
    role: 'distributor_user',
    companyId: 'co_itc',
    distributorId: 'd02',
    createdAt: '2024-06-01',
    lastActive: '2026-04-19',
    permissions: DEFAULT_PERMISSIONS.distributor_user,
  },
];

export function formatMobile(mobile: string): string {
  const m = mobile.replace(/\D/g, '');
  if (m.length !== 10) return mobile;
  return `${m.slice(0, 5)} ${m.slice(5)}`;
}

// Mutable in-memory store for UI-created records (demo only).
export const usersStore: AppUser[] = [...seedUsers];
export const companiesStore: Company[] = [...companies];
