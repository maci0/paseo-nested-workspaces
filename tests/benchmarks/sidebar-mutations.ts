import assert from "node:assert/strict";
import { needsSidebarRefresh } from "../../client/sidebar-mutations";
import { nest } from "../../client/tree";

const rows = Array.from({ length: 10_000 }, (_, index) => ({
  scope: "host",
  directory: `/project-${index}`,
}));
const workspaceRow = { closest: () => workspaceRow };
const list = { contains: () => true };
const records = Array.from({ length: 100 }, () => ({ target: workspaceRow }));
for (const filtered of [false, true, true, false, false, true, true, false, false, true]) {
  const start = performance.now();
  const refresh = filtered ? needsSidebarRefresh(list, records) : records.some(list.contains);
  const result = refresh ? nest(rows) : undefined;
  const elapsedMs = performance.now() - start;
  assert.equal(result?.length, filtered ? undefined : rows.length);
  console.log(JSON.stringify({ filtered, elapsedMs }));
}
