import test from "node:test";
import assert from "node:assert/strict";
import {
  batch,
  compare,
  initialBreaker,
  initialPool,
  memory,
  request,
} from "../src/app/lab/models.ts";

test("adding a server moves fewer keys than modulo and removal reverses the move", () => {
  for (let n = 2; n < 8; n++)
    for (let r = 1; r <= 5; r++) {
      const { moved, modulo } = compare(n, n + 1, r);
      assert.deepEqual(moved, compare(n + 1, n, r).moved);
      assert.ok(moved.some(Boolean) && moved.filter(Boolean).length < modulo);
    }
});
test("open breaker blocks traffic until probe, failed probe reopens", () => {
  const send = (state, offline = true) => request(state, offline, 2, 1);
  const open = send(send(initialBreaker));
  assert.equal(open.remaining, 1);
  const probe = send(open, false);
  assert.equal(probe.blocked, 1);
  assert.equal(send(probe).remaining, 1);
  assert.equal(send(probe, false).failures, 0);
});
test("old requests expire and leaks persist", () => {
  const full = batch(initialPool, 3, 6, false);
  const next = batch(full, 3, 0, true);
  assert.equal(next.expired, 1);
  assert.equal(next.busy, 2);
  assert.equal(batch(next, 3, 0, false).leaked, 1);
});
test("each sequence gets its required pages and releases them on completion", () => {
  for (const size of [4, 8, 16])
    for (let t = 0; t <= 13; t++) {
      const { pages, lengths } = memory(t, size);
      lengths.forEach((n, i) =>
        assert.equal(pages.filter((p) => p === i).length, Math.ceil(n / size)),
      );
      if (t === 13) assert.ok(pages.every((p) => p === -1));
    }
});
