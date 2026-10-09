'use client';

import { useCallback, useEffect, useState } from 'react';
import { Checkbox } from '@/components/ui/checkbox';
import { createClient } from '@/lib/supabase';
import { formatMonthKey, monthKey, previousMonthKey, TIME_ZONE } from '@/lib/monthly';
import { MonthlyChore } from '@/lib/types';
import { cn } from '@/lib/utils';

function formatDay(iso: string): string {
  return new Intl.DateTimeFormat('es-CL', { timeZone: TIME_ZONE, day: 'numeric', month: 'short' }).format(new Date(iso));
}

function checkFor(chore: MonthlyChore, month: string) {
  return chore.checks.find((c) => c.month === month);
}

export function MonthlyChecklist({ initialChores }: { initialChores: MonthlyChore[] }) {
  const [chores, setChores] = useState(initialChores);
  const [adding, setAdding] = useState(false);
  const [newName, setNewName] = useState('');
  const [error, setError] = useState(false);

  const currentMonth = monthKey(new Date());
  const lastMonth = previousMonthKey(currentMonth);
  const doneCount = chores.filter((c) => checkFor(c, currentMonth)).length;
  // Chores that existed last month but were never marked done for it
  const overdue = chores.filter(
    (c) => monthKey(new Date(c.created_at)) <= lastMonth && !checkFor(c, lastMonth)
  );

  const refetch = useCallback(() => {
    fetch('/api/monthly')
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((data: MonthlyChore[]) => setChores(data))
      .catch(console.error);
  }, []);

  // Realtime: refetch whenever the other person changes something
  useEffect(() => {
    const supabase = createClient();
    const channel = supabase
      .channel('monthly_chores_changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'monthly_chores' }, refetch)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'monthly_chore_checks' }, refetch)
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [refetch]);

  const setDone = async (chore: MonthlyChore, month: string, done: boolean) => {
    setChores((prev) => prev.map((c) => {
      if (c.id !== chore.id) return c;
      const others = c.checks.filter((ch) => ch.month !== month);
      return { ...c, checks: done ? [...others, { month, done_at: new Date().toISOString() }] : others };
    }));
    const res = await fetch(`/api/monthly/${chore.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ month, done }),
    }).catch(() => null);
    if (!res?.ok) { setError(true); refetch(); }
  };

  const remove = async (chore: MonthlyChore) => {
    if (!confirm(`¿Eliminar "${chore.name}" de la lista?`)) return;
    setChores((prev) => prev.filter((c) => c.id !== chore.id));
    const res = await fetch(`/api/monthly/${chore.id}`, { method: 'DELETE' }).catch(() => null);
    if (!res?.ok) { setError(true); refetch(); }
  };

  const submit = async () => {
    const name = newName.trim();
    setNewName('');
    setAdding(false);
    if (!name) return;
    const position = chores.reduce((max, c) => Math.max(max, c.position), -1) + 1;
    const res = await fetch('/api/monthly', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, position }),
    }).catch(() => null);
    if (!res?.ok) { setError(true); return; }
    const created: MonthlyChore = await res.json();
    setChores((prev) => (prev.some((c) => c.id === created.id) ? prev : [...prev, created]));
  };

  return (
    <div>
      <div className="flex items-baseline justify-between mb-4">
        <h1 className="text-2xl font-bold">Pendientes del mes</h1>
        <span className="text-sm text-muted-foreground">
          {doneCount}/{chores.length}
        </span>
      </div>

      {overdue.length > 0 && (
        <div className="mb-4 rounded-md border border-amber-300 bg-amber-50 p-3 text-amber-900 dark:border-amber-700 dark:bg-amber-950 dark:text-amber-100">
          <p className="text-sm font-medium mb-2">⚠ Quedó sin marcar en {formatMonthKey(lastMonth)}:</p>
          <ul className="space-y-1">
            {overdue.map((chore) => (
              <li key={chore.id} className="flex items-center justify-between gap-2 text-sm">
                <span>{chore.name}</span>
                <button
                  onClick={() => setDone(chore, lastMonth, true)}
                  className="text-xs rounded border border-amber-400 px-2 py-0.5 hover:bg-amber-100 dark:border-amber-600 dark:hover:bg-amber-900"
                >
                  Ya está hecho
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      <p className="text-sm text-muted-foreground mb-3 capitalize">{formatMonthKey(currentMonth)}</p>

      <div className="space-y-0.5">
        {chores.map((chore) => {
          const check = checkFor(chore, currentMonth);
          return (
            <label
              key={chore.id}
              className="flex items-center gap-3 py-1.5 px-2 rounded-md cursor-pointer hover:bg-muted/50 group"
            >
              <Checkbox checked={!!check} onCheckedChange={() => setDone(chore, currentMonth, !check)} />
              <span className={cn('text-sm select-none flex-1', check && 'line-through text-muted-foreground')}>
                {chore.name}
              </span>
              {check && (
                <span className="text-xs text-muted-foreground">{formatDay(check.done_at)}</span>
              )}
              <button
                onClick={(e) => { e.preventDefault(); remove(chore); }}
                className="opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-destructive transition-opacity p-0.5 rounded"
                tabIndex={-1}
                aria-label={`Eliminar ${chore.name}`}
              >
                ✕
              </button>
            </label>
          );
        })}
      </div>

      <div className="mt-2 px-2">
        {adding ? (
          <input
            autoFocus
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') submit();
              if (e.key === 'Escape') { setAdding(false); setNewName(''); }
            }}
            onBlur={submit}
            placeholder="Nombre del pendiente..."
            className="text-sm border rounded px-2 py-1 w-full bg-background focus:outline-none focus:ring-1 focus:ring-ring"
          />
        ) : (
          <div className="flex items-center gap-2">
            <button
              onClick={() => { setAdding(true); setError(false); }}
              className="text-sm text-muted-foreground hover:text-foreground flex items-center gap-1 py-1"
            >
              + Agregar pendiente
            </button>
            {error && <span className="text-xs text-destructive">⚠ Error al guardar</span>}
          </div>
        )}
      </div>
    </div>
  );
}
