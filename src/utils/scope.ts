import type { AppUser, Distributor, Role } from '../types';
import { distributors } from '../data/mockData';

/** Return the distributors a user is allowed to see. */
export function visibleDistributors(user: AppUser | null): Distributor[] {
  if (!user) return [];
  switch (user.role) {
    case 'super_admin':
      return distributors;
    case 'distributor_admin':
      return distributors.filter((d) => d.companyId === user.companyId);
    case 'itc_employee':
      return distributors.filter((d) =>
        d.companyId === user.companyId &&
        (user.assignedDistributorIds ?? []).includes(d.id)
      );
    case 'distributor_user':
      return distributors.filter((d) => d.id === user.distributorId);
    default:
      return [];
  }
}

/** Does the user have permission to see this distributor? */
export function canAccessDistributor(user: AppUser | null, distributorId: string): boolean {
  if (!user) return false;
  const ids = new Set(visibleDistributors(user).map((d) => d.id));
  return ids.has(distributorId);
}

/** Route a role to its natural landing page after login. */
export function landingRoute(role: Role, user?: AppUser): string {
  switch (role) {
    case 'super_admin': return '/';
    case 'distributor_admin': return '/';
    case 'itc_employee': return '/';
    case 'distributor_user': return user?.distributorId ? `/distributor/${user.distributorId}` : '/';
  }
}
