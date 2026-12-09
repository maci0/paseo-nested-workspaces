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
  return records.some(({ target }) => {
    const element = target.closest ? target : target.parentElement;
    return list.contains(target) && !element?.closest?.(WORKSPACE_ROW_SELECTOR);
  });
}
