import { expect, test } from "bun:test";
import { changesOnlyWorkspaceRows, needsSidebarRefresh } from "../client/sidebar-mutations";

test("skips workspace row contents and refreshes structural changes", () => {
  const workspaceRow = { closest: () => workspaceRow };
  const text = { parentElement: workspaceRow };
  const group = { closest: () => null };
  const elsewhere = {};
  const list = { contains: (target: unknown) => target !== elsewhere };

  expect(needsSidebarRefresh(list, [{ target: workspaceRow }, { target: text }])).toBe(false);
  expect(needsSidebarRefresh(list, [{ target: elsewhere }])).toBe(false);
  expect(needsSidebarRefresh(list, [{ target: workspaceRow }, { target: group }])).toBe(true);
});

test("workspace-only changes can reuse placements, project or wrapper changes cannot", () => {
  const group = { matches: (selector: string) => selector === '[role="group"]' };
  const workspace = { matches: (selector: string) => selector.includes("sidebar-workspace-row-") };
  const project = { matches: () => false };
  expect(changesOnlyWorkspaceRows({ target: group, addedNodes: [workspace] })).toBe(true);
  expect(changesOnlyWorkspaceRows({ target: group, removedNodes: [workspace] })).toBe(true);
  expect(changesOnlyWorkspaceRows({ target: group, addedNodes: [project] })).toBe(false);
  expect(changesOnlyWorkspaceRows({ target: project, addedNodes: [workspace] })).toBe(false);
});
