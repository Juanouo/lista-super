export const dynamic = 'force-dynamic';

import { createClient } from '@/lib/supabase';
import { MonthlyChore } from '@/lib/types';
import { fetchMonthlyChores } from '@/lib/monthly';
import { TabNav } from '@/components/nav/TabNav';
import { MonthlyChecklist } from '@/components/mensual/MonthlyChecklist';

async function getChores(): Promise<MonthlyChore[]> {
  try {
    return await fetchMonthlyChores(createClient());
  } catch {
    return [];
  }
}

export default async function MensualPage() {
  const chores = await getChores();

  return (
    <div className="max-w-lg mx-auto p-4">
      <TabNav />
      <MonthlyChecklist initialChores={chores} />
    </div>
  );
}
