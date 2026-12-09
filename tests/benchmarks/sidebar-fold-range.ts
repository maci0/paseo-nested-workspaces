import assert from "node:assert/strict";
import { subtreeEnds } from "../../client/tree";

const count = Number(process.argv[2] ?? 1_000_000);
const changed = Math.floor(count / 2);
const items = Array.from({ length: count }, (_, index) => ({
  depth: index > changed && index <= changed + 2 ? index - changed : 0,
}));
const ends = subtreeEnds(items);
assert.equal(ends[changed], changed + 3);
for (const all of [true, false, false, true, true, false, false, true, true, false]) {
  const start = performance.now();
  let hidden = 0;
  const end = all ? count : ends[changed]!;
  for (let index = all ? 0 : changed + 1; index < end; index++) {
    if (items[index]!.depth !== 0) hidden++;
  }
  const elapsedMs = performance.now() - start;
  assert.equal(hidden, 2);
  console.log(JSON.stringify({ count, all, elapsedMs }));
}
