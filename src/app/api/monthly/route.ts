import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase';
import { fetchMonthlyChores } from '@/lib/monthly';
import { MonthlyChore } from '@/lib/types';

export async function GET() {
  try {
    return NextResponse.json(await fetchMonthlyChores(createClient()));
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const { name, position } = await request.json() as { name: string; position: number };
    const supabase = createClient();
    const { data, error } = await supabase
      .from('monthly_chores')
      .insert({ name, position })
      .select('id, name, position, created_at')
      .single();

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ ...data, checks: [] } as MonthlyChore);
  } catch {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  }
}
