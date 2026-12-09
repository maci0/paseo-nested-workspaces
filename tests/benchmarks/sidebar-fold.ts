import assert from "node:assert/strict";
import { nest } from "../../client/tree";

const count = Number(process.argv[2] ?? 100_000);
const sections = Array.from({ length: count }, (_, index) => ({
  scope: "host", directory: index ? `/parent/repo-${index}` : "/parent",
}));
const placement = nest(sections);
for (const rebuilt of [true, false, false, true, true, false, false, true, true, false]) {
  const start = performance.now();
  const ordered = rebuilt ? nest(sections) : placement;
  const hidden = new Set();
  for (const { item, parent } of ordered) {
    if (parent && (parent === sections[0] || hidden.has(parent))) hidden.add(item);
  }
  const elapsedMs = performance.now() - start;
  assert.equal(hidden.size, count - 1);
  console.log(JSON.stringify({ count, rebuilt, elapsedMs }));
}
