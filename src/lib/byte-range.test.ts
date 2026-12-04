import { test } from "node:test";
import assert from "node:assert/strict";
import { parseRange, sliceStream } from "./byte-range";

test("parses the ranges browsers send", () => {
  assert.deepEqual(parseRange("bytes=0-1", 100), { start: 0, end: 1 });
  assert.deepEqual(parseRange("bytes=10-", 100), { start: 10, end: 99 });
  assert.deepEqual(parseRange("bytes=-5", 100), { start: 95, end: 99 });
  assert.deepEqual(parseRange("bytes=90-500", 100), { start: 90, end: 99 });
  assert.equal(parseRange(null, 100), null);
  assert.equal(parseRange("bytes=0-1,5-6", 100), null);
  assert.equal(parseRange("bytes=100-", 100), "unsatisfiable");
});

test("streams exactly the requested bytes across chunk boundaries", async () => {
  const source = new ReadableStream<Uint8Array>({
    start(controller) {
      for (let i = 0; i < 10; i += 1) controller.enqueue(Uint8Array.from({ length: 10 }, (_, j) => i * 10 + j));
      controller.close();
    },
  });
  const out = new Uint8Array(await new Response(sliceStream(source, { start: 8, end: 31 })).arrayBuffer());
  assert.equal(out.length, 24);
  assert.equal(out[0], 8);
  assert.equal(out[23], 31);
});
