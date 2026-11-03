'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';

const TABS = [
  { href: '/', label: 'Súper' },
  { href: '/mensual', label: 'Mensual' },
  { href: '/elsa', label: 'Elsa' },
];

export function TabNav() {
  const pathname = usePathname();

  return (
    <nav className="flex gap-1 mb-4 border-b">
      {TABS.map((tab) => (
        <Link
          key={tab.href}
          href={tab.href}
          className={cn(
            'px-3 py-2 text-sm -mb-px border-b-2',
            pathname === tab.href
              ? 'border-primary font-medium text-foreground'
              : 'border-transparent text-muted-foreground hover:text-foreground'
          )}
        >
          {tab.label}
        </Link>
      ))}
    </nav>
  );
}
