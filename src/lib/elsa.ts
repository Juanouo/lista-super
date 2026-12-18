// Elsa's pay depends on how many Wednesdays (her work day) the month has
export const PAY_BY_WEDNESDAYS: Record<number, { previred: number; liquido: number }> = {
  4: { previred: 199576, liquido: 162755 },
  5: { previred: 249470, liquido: 203444 },
};

export const PREVIRED_URL = 'https://www.previred.com/wPortal/login/login.jsp';
export const DROPBOX_URL = 'https://www.dropbox.com/home/Elsa%20Fernandez';

/** Day-of-month numbers of every Wednesday in a 'YYYY-MM' month */
export function wednesdaysIn(key: string): number[] {
  const [y, m] = key.split('-').map(Number);
  const daysInMonth = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const days: number[] = [];
  for (let d = 1; d <= daysInMonth; d++) {
    if (new Date(Date.UTC(y, m - 1, d)).getUTCDay() === 3) days.push(d);
  }
  return days;
}

export function formatCLP(amount: number): string {
  return new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP' }).format(amount);
}
