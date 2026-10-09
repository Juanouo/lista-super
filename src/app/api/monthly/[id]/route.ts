import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase';

// Mark/unmark a chore as done for a given month ('YYYY-MM')
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  try {
    const { month, done } = await request.json() as { month: string; done: boolean };
    const supabase = createClient();
    const { error } = done
      ? await supabase.from('monthly_chore_checks').upsert({ chore_id: id, month, done_at: new Date().toISOString() })
      : await supabase.from('monthly_chore_checks').delete().eq('chore_id', id).eq('month', month);

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const supabase = createClient();
  const { error } = await supabase.from('monthly_chores').delete().eq('id', id);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
