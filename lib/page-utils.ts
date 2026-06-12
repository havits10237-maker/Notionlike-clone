export function collectDescendantPageIds(
  pages: { id: string; parentId: string | null }[],
  rootId: string,
): Set<string> {
  const toDelete = new Set<string>([rootId])
  let changed = true
  while (changed) {
    changed = false
    for (const page of pages) {
      if (page.parentId && toDelete.has(page.parentId) && !toDelete.has(page.id)) {
        toDelete.add(page.id)
        changed = true
      }
    }
  }
  return toDelete
}

export function isPersistedId(id: string): boolean {
  return !/^(b|page)-/.test(id)
}
