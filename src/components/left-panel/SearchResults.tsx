'use client';

import { useMemo } from 'react';
import { Section } from '@/lib/types';
import { normalize } from '@/lib/utils';
import { ItemRow } from './ItemRow';

interface SearchResultsProps {
  sections: Section[];
  query: string;
}

interface Match {
  sectionId: string;
  sectionTitle: string;
  subsectionId?: string;
  subsectionTitle?: string;
  itemId: string;
  itemName: string;
}

function findMatches(sections: Section[], query: string): Match[] {
  const q = normalize(query);
  const matches: Match[] = [];

  for (const section of sections) {
    const sectionMatches = normalize(section.title).includes(q);

    for (const item of section.items) {
      if (sectionMatches || normalize(item.name).includes(q)) {
        matches.push({
          sectionId: section.id,
          sectionTitle: section.title,
          itemId: item.id,
          itemName: item.name,
        });
      }
    }

    for (const sub of section.subsections) {
      const subMatches = sectionMatches || normalize(sub.title).includes(q);
      for (const item of sub.items) {
        if (subMatches || normalize(item.name).includes(q)) {
          matches.push({
            sectionId: section.id,
            sectionTitle: section.title,
            subsectionId: sub.id,
            subsectionTitle: sub.title,
            itemId: item.id,
            itemName: item.name,
          });
        }
      }
    }
  }

  return matches;
}

export function SearchResults({ sections, query }: SearchResultsProps) {
  const matches = useMemo(() => findMatches(sections, query), [sections, query]);

  if (matches.length === 0) {
    return (
      <p className="text-sm text-muted-foreground px-2 py-6 text-center">
        No se encontró ningún ítem para &ldquo;{query}&rdquo;.
      </p>
    );
  }

  return (
    <div className="py-2">
      <p className="text-xs text-muted-foreground px-2 mb-2">
        {matches.length} {matches.length === 1 ? 'resultado' : 'resultados'}
      </p>
      {matches.map((match) => (
        <div key={match.itemId}>
          <p className="text-[11px] text-muted-foreground/70 uppercase tracking-wide px-2 pt-1">
            {match.sectionTitle}
            {match.subsectionTitle ? ` › ${match.subsectionTitle}` : ''}
          </p>
          <ItemRow
            item={{ id: match.itemId, name: match.itemName }}
            sectionTitle={match.sectionTitle}
            sectionId={match.sectionId}
            subsectionId={match.subsectionId}
          />
        </div>
      ))}
    </div>
  );
}
