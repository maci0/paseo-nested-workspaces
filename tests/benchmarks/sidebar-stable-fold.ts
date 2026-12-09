import assert from "node:assert/strict";
import { takeFoldChanges } from "../../client/tree";

const count = Number(process.argv[2] ?? 1_000_000);
const hidden = new Uint8Array(count);
const folded = [false];
const changed = new Set([0]);
for (const scan of [true, false, false, true, true, false, false, true, true, false]) {
  const start = performance.now();
  let visited = 0;
  const roots = scan ? [0] : takeFoldChanges(changed, folded, () => false);
  for (const root of roots) {
    for (let index = root + 1; index < count; index++) {
      if (hidden[index] !== 0) hidden[index] = 0;
      visited++;
    }
  }
  const elapsedMs = performance.now() - start;
  assert.equal(visited, scan ? count - 1 : 0);
  console.log(JSON.stringify({ count, scan, visited, elapsedMs }));
}
