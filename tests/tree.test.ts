import { expect, test } from "bun:test";
import { nest, owningParent, subtreeEnds, takeFoldChanges } from "../client/tree";

test("owningParent picks the nearest strict ancestor", () => {
  const parents = ["/home/u", "/home/u/Projects", "/home/u/Projects/app", "/other"];
  expect(owningParent("/home/u/Projects/app/repos/x", parents)).toBe("/home/u/Projects/app");
  expect(owningParent("/home/u/Projects/app", parents)).toBe("/home/u/Projects");
  expect(owningParent("/home/u", parents)).toBeUndefined();
  expect(owningParent("/home/user", parents)).toBeUndefined();
  expect(owningParent("C:\\src\\app", ["C:\\src", "C:/src/app"])).toBe("C:\\src");
});

test("nest orders children after their parent and keeps sibling order", () => {
  const entry = (id: string, directory: string, scope = "host") => ({ id, directory, scope });
  const placed = nest([
    entry("web", "/acme/web"),
    entry("sdk", "/acme/api/vendor/sdk"),
    entry("acme", "/acme"),
    entry("notes", "/notes"),
    entry("api", "/acme/api"),
    entry("acme-again", "/acme/"),
    entry("other-host", "/acme/web/x", "host2"),
  ]);
  expect(placed.map(({ item, depth, parent }) => `${depth}:${item.id}<${parent?.id ?? ""}`)).toEqual([
    "0:acme<",
    "1:web<acme",
    "1:api<acme",
    "2:sdk<api",
    "0:notes<",
    "0:acme-again<",
    "0:other-host<",
  ]);
});

test("nest finds normalized drive roots and never crosses hosts", () => {
  const root = { directory: "C:\\", scope: "first" };
  const parent = { directory: "C:/code/", scope: "first" };
  const child = { directory: "C:\\code\\repo", scope: "first" };
  const other = { directory: child.directory, scope: "second" };
  expect(nest([child, other, parent, root])).toEqual([
    { item: other, depth: 0, parent: undefined },
    { item: root, depth: 0, parent: undefined },
    { item: parent, depth: 1, parent: root },
    { item: child, depth: 2, parent },
  ]);
});

test("subtree ends cover every descendant without including later siblings", () => {
  expect(subtreeEnds([0, 1, 2, 1, 2, 3, 0, 1].map((depth) => ({ depth })))).toEqual([
    6, 3, 3, 6, 6, 6, 8, 8,
  ]);
  expect(subtreeEnds([])).toEqual([]);
});

test("fold updates include only actual state transitions in tree order", () => {
  const previous = [false, true, false, true];
  const changed = new Set([3, 0, 2]);
  const latest = [true, true, false, false];
  expect(takeFoldChanges(changed, previous, (index) => latest[index]!)).toEqual([0, 3]);
  expect(previous).toEqual(latest);
  expect(takeFoldChanges(changed, previous, (index) => latest[index]!)).toEqual([]);
});
