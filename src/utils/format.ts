// Indian number formatting (lakhs, crores)
export function inr(v: number): string {
  if (v >= 1_00_00_000) return `₹${(v / 1_00_00_000).toFixed(2)} Cr`;
  if (v >= 1_00_000) return `₹${(v / 1_00_000).toFixed(2)} L`;
  if (v >= 1000) return `₹${(v / 1000).toFixed(1)}K`;
  return `₹${Math.round(v).toLocaleString('en-IN')}`;
}

export function inrFull(v: number): string {
  return `₹${Math.round(v).toLocaleString('en-IN')}`;
}

export function num(v: number): string {
  return v.toLocaleString('en-IN');
}

export function pct(v: number, digits = 0): string {
  return `${v.toFixed(digits)}%`;
}

export function shortDate(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });
}
