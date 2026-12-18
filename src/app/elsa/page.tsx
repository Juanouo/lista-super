// Rendered per request so the month is always up to date
export const dynamic = 'force-dynamic';

import { TabNav } from '@/components/nav/TabNav';
import { formatMonthKey, monthKey, previousMonthKey } from '@/lib/monthly';
import { DROPBOX_URL, formatCLP, PAY_BY_WEDNESDAYS, PREVIRED_URL, wednesdaysIn } from '@/lib/elsa';

export default function ElsaPage() {
  // Salary is paid at the start of each month for the previous month
  const month = previousMonthKey(monthKey(new Date()));
  const wednesdays = wednesdaysIn(month);
  const pay = PAY_BY_WEDNESDAYS[wednesdays.length];

  return (
    <div className="max-w-lg mx-auto p-4">
      <TabNav />

      <h1 className="text-2xl font-bold mb-1">Elsa</h1>
      <p className="text-sm text-muted-foreground mb-4">
        Sueldo de <span>{formatMonthKey(month)}</span>: {wednesdays.length} miércoles (
        {wednesdays.join(', ')})
      </p>

      {pay ? (
        <div className="space-y-3">
          <div className="rounded-md border p-4">
            <p className="text-sm text-muted-foreground">Sueldo líquido (depositar a Elsa)</p>
            <p className="text-3xl font-bold tabular-nums">{formatCLP(pay.liquido)}</p>
          </div>

          <div className="rounded-md border p-4">
            <p className="text-sm text-muted-foreground">Sueldo Previred (cotizaciones)</p>
            <p className="text-3xl font-bold tabular-nums">{formatCLP(pay.previred)}</p>
            <a
              href={PREVIRED_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block mt-2 text-sm underline underline-offset-2 hover:text-primary"
            >
              Ir a Previred ↗
            </a>
          </div>
        </div>
      ) : (
        <p className="text-sm text-destructive">No hay monto definido para {wednesdays.length} miércoles.</p>
      )}

      <a
        href={DROPBOX_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-block mt-4 text-sm underline underline-offset-2 hover:text-primary"
      >
        Carpeta en Dropbox ↗
      </a>
    </div>
  );
}
