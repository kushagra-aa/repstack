type SetLink = { id: string; parentSetId?: string | null; completed: boolean };

export function groupDropSets<T extends SetLink>(sets: T[]): T[][] {
  return sets.filter((set) => !set.parentSetId).map((parent) =>
    [parent, ...sets.filter((set) => set.parentSetId === parent.id)]);
}

export function validDropSets(sets: SetLink[]) {
  const byId = new Map(sets.map((set) => [set.id, set]));
  return byId.size === sets.length && sets.every((set) => {
    if (!set.parentSetId) return true;
    const parent = byId.get(set.parentSetId);
    return !!parent && parent.id !== set.id && !parent.parentSetId && (!set.completed || parent.completed);
  });
}

export function moveItem<T>(items: T[], index: number, direction: -1 | 1): T[] {
  const destination = index + direction;
  if (index < 0 || index >= items.length || destination < 0 || destination >= items.length) return items;
  const next = [...items];
  [next[index], next[destination]] = [next[destination], next[index]];
  return next;
}

export function moveSetGroup<T extends SetLink>(sets: T[], index: number, direction: -1 | 1) {
  return moveItem(groupDropSets(sets), index, direction).flat();
}

export function moveDrop<T extends SetLink>(sets: T[], parentId: string, index: number, direction: -1 | 1) {
  return groupDropSets(sets).flatMap((group) => group[0].id === parentId
    ? [group[0], ...moveItem(group.slice(1), index, direction)] : group);
}
