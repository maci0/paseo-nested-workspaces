/**
 * Nest entries by directory containment, the way the DeepSeek harness
 * "Workspace Tree" does: an entry sits under the nearest other entry whose
 * directory contains its own. Pure; `web.ts` applies the result to the sidebar.
 */

export interface NestInput {
  /** Absolute directory in the host's spelling. */
  directory: string;
  /** Entries nest only under entries with the same scope (the host). */
  scope: string;
}

export interface Nested<T> {
  item: T;
  depth: number;
  parent: T | undefined;
}

/** Normalize separators for comparison; a POSIX backslash is not a separator. */
function folderPath(path: string): string {
  const windows = /^[A-Za-z]:[/\\]/.test(path) || path.startsWith("\\\\");
  return (windows ? path.replaceAll("\\", "/") : path).replace(/\/+$/, "");
}

/** Nearest directory in `parents` that strictly contains `path`, or undefined. Case-sensitive. */
export function owningParent(path: string, parents: readonly string[]): string | undefined {
  const child = folderPath(path);
  let owner: string | undefined;
  let length = -1;
  for (const parent of parents) {
    const root = folderPath(parent);
    if (root.length > length && child !== root && child.startsWith(`${root}/`)) {
      owner = parent;
      length = root.length;
    }
  }
  return owner;
}

/**
 * Depth-first order with each entry after its parent. Siblings keep their
 * input order. Entries sharing one directory are siblings; the first of them
 * is the parent of that directory's children.
 */
export function nest<T extends NestInput>(items: readonly T[]): Nested<T>[] {
  const scopes = new Map<string, Map<string, T>>();
  for (const item of items) {
    const owners = scopes.get(item.scope) ?? new Map<string, T>();
    const directory = folderPath(item.directory);
    if (!owners.has(directory)) owners.set(directory, item);
    scopes.set(item.scope, owners);
  }
  const childrenOf = new Map<T | undefined, T[]>();
  for (const item of items) {
    const owners = scopes.get(item.scope)!;
    const directory = folderPath(item.directory);
    let parent: T | undefined;
    for (
      let slash = directory.lastIndexOf("/");
      slash >= 0;
      slash = slash === 0 ? -1 : directory.lastIndexOf("/", slash - 1)
    ) {
      parent = owners.get(directory.slice(0, slash));
      if (parent) break;
    }
    const siblings = childrenOf.get(parent) ?? [];
    siblings.push(item);
    childrenOf.set(parent, siblings);
  }

  const result: Nested<T>[] = [];
  const roots = childrenOf.get(undefined);
  if (!roots) return result;
  const stack = [roots.values()];
  const parents: T[] = [];
  while (stack.length > 0) {
    const next = stack[stack.length - 1]!.next();
    if (next.done) {
      stack.pop();
      parents.pop();
      continue;
    }
    const item = next.value;
    result.push({ item, depth: parents.length, parent: parents[parents.length - 1] });
    const children = childrenOf.get(item);
    if (children) {
      parents.push(item);
      stack.push(children.values());
    }
  }
  return result;
}

/** A depth-first subtree ends at the first entry at the same or shallower depth. */
export function subtreeEnds(items: readonly { depth: number }[]): number[] {
  const ends = new Array<number>(items.length);
  for (let index = items.length - 1; index >= 0; index--) {
    let end = index + 1;
    while (end < items.length && items[end]!.depth > items[index]!.depth) end = ends[end]!;
    ends[index] = end;
  }
  return ends;
}

/** Compare the final group state after coalesced mutations, even for groups hidden by an ancestor. */
export function takeFoldChanges(
  changed: ReadonlySet<number>,
  previous: boolean[],
  isFolded: (index: number) => boolean,
): number[] {
  const transitions: number[] = [];
  for (const index of changed) {
    const folded = isFolded(index);
    if (previous[index] === folded) continue;
    previous[index] = folded;
    transitions.push(index);
  }
  return transitions.sort((left, right) => left - right);
}
