import assert from "node:assert/strict";
import { nest } from "../../client/tree";

const count = Number(process.argv[2] ?? 10_000);
const baseline = process.argv[3];
assert(Number.isSafeInteger(count) && count > 0 && count % 2 === 0);
const implementation: typeof nest = baseline ? (await import(baseline)).nest : nest;
const items = Array.from({ length: count }, (_, index) => {
  const root = `/workspaces/project-${index >> 1}`;
  return { scope: "local", directory: index % 2 ? `${root}/child` : root };
});
for (let sample = 0; sample < (count >= 1_000_000 ? 3 : 5); sample++) {
  const start = performance.now();
  const result = implementation(items);
  const elapsedMs = performance.now() - start;
  assert.equal(result.length, count);
  for (let index = 1; index < count; index += 2) {
    assert.equal(result[index]?.parent, items[index - 1]);
    assert.equal(result[index]?.depth, 1);
  }
  console.log(JSON.stringify({ count, baseline: Boolean(baseline), elapsedMs }));
}
