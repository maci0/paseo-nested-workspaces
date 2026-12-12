const WORKSPACE_ROW_SELECTOR = '[data-testid^="sidebar-workspace-row-"]';

interface MutationTarget {
  readonly parentElement?: MutationTarget | null;
  closest?(selector: string): MutationTarget | null;
}

/** Ignore updates inside workspace rows. Changes to their parent can change project folding. */
export function needsSidebarRefresh(
  list: { contains(target: MutationTarget): boolean },
  records: readonly { readonly target: MutationTarget }[],
): boolean {
  return records.some(({ target }) => affectsSidebar(list, target));
}

export function affectsSidebar(
  list: { contains(target: MutationTarget): boolean },
  target: MutationTarget,
): boolean {
  const element = target.closest ? target : target.parentElement;
  return list.contains(target) && !element?.closest?.(WORKSPACE_ROW_SELECTOR);
}

export function changesOnlyWorkspaceRows(record: {
  readonly target: { matches?(selector: string): boolean };
  readonly addedNodes?: Iterable<{ matches?(selector: string): boolean }>;
  readonly removedNodes?: Iterable<{ matches?(selector: string): boolean }>;
}): boolean {
  if (!record.target.matches?.('[role="group"]')) return false;
  for (const nodes of [record.addedNodes ?? [], record.removedNodes ?? []]) {
    for (const node of nodes) if (!node.matches?.(WORKSPACE_ROW_SELECTOR)) return false;
  }
  return true;
}

export function isProjectFolded(expanded: string | null, childCount: number): boolean {
  return expanded === null ? childCount < 2 : expanded === "false";
}
