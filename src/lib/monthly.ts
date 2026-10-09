import { SupabaseClient } from '@supabase/supabase-js';
import { MonthlyChore, MonthlyCheck } from '@/lib/types';

// Fixed timezone so server and client agree on which month it is
export const TIME_ZONE = 'America/Santiago';

/** 'YYYY-MM' for the given date in TIME_ZONE */
export function monthKey(date: Date): string {
  // en-CA formats as YYYY-MM
  return new Intl.DateTimeFormat('en-CA', { timeZone: TIME_ZONE, year: 'numeric', month: '2-digit' }).format(date);
}

export function previousMonthKey(key: string): string {
  const [y, m] = key.split('-').map(Number);
  return m === 1 ? `${y - 1}-12` : `${y}-${String(m - 1).padStart(2, '0')}`;
}

/** Spanish month name (e.g. "septiembre 2026") for a 'YYYY-MM' key */
export function formatMonthKey(key: string): string {
  return new Intl.DateTimeFormat('es-CL', { timeZone: 'UTC', month: 'long', year: 'numeric' }).format(new Date(`${key}-15T12:00:00Z`));
}

/** Chores with their checks for the current and previous month */
export async function fetchMonthlyChores(supabase: SupabaseClient): Promise<MonthlyChore[]> {
  const current = monthKey(new Date());
  const [chores, checks] = await Promise.all([
    supabase.from('monthly_chores').select('id, name, position, created_at').order('position'),
    supabase.from('monthly_chore_checks').select('chore_id, month, done_at').in('month', [current, previousMonthKey(current)]),
  ]);
  if (chores.error) throw chores.error;
  if (checks.error) throw checks.error;

  return chores.data.map((chore) => ({
    ...chore,
    checks: checks.data
      .filter((c) => c.chore_id === chore.id)
      .map(({ month, done_at }): MonthlyCheck => ({ month, done_at })),
  }));
}
