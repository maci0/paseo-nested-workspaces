import { expect, test } from "bun:test";
import { needsSidebarRefresh } from "../client/sidebar-mutations";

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
