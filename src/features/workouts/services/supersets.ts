type Entry = { id: string; exerciseId: string; supersetId?: string | null };

export function groupSupersets<T extends Entry>(entries: T[]): T[][] {
  const seen = new Set<string>();
  const groups: T[][] = [];
  for (const entry of entries) {
    if (!entry.supersetId) { groups.push([entry]); continue; }
    if (seen.has(entry.supersetId)) continue;
    seen.add(entry.supersetId);
    groups.push(entries.filter((item) => item.supersetId === entry.supersetId));
  }
  return groups;
}

export function validSupersets(entries: Entry[]) {
  const groups = groupSupersets(entries);
  return groups.every((group) => !group[0].supersetId ||
    (group.length === 2 && group[0].exerciseId !== group[1].exerciseId));
}
