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
