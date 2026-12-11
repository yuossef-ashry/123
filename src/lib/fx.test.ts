import assert from "node:assert/strict";
import test from "node:test";
import { DEMO_EGP_PER_USD } from "./config";
import { fallbackRate, parseRate } from "./fx";

const NOW = 1_767_000_000_000; // 2025-12-30, ms
const sec = (ms: number) => Math.floor(ms / 1000);

test("a success body inside its window is the live rate", () => {
  const r = parseRate(
    {
      result: "success",
      rates: { EGP: 47.85 },
      time_last_update_unix: sec(NOW - 3_600_000),
      time_next_update_unix: sec(NOW + 3_600_000),
    },
    NOW,
  );
  assert.equal(r.source, "live");
  assert.equal(r.egpPerUsd, 47.85);
  assert.equal(r.reason, null);
  assert.ok(r.fetchedAt?.endsWith("Z"));
  assert.ok(r.nextUpdateAt?.endsWith("Z"));
});

test("a rate past its own next-update window falls back and says why", () => {
  const r = parseRate(
    {
      result: "success",
      rates: { EGP: 47.85 },
      time_last_update_unix: sec(NOW - 90_000_000),
      time_next_update_unix: sec(NOW - 3_600_000),
    },
    NOW,
  );
  assert.equal(r.source, "fallback");
  assert.equal(r.reason, "stale");
  assert.equal(r.egpPerUsd, DEMO_EGP_PER_USD);
  // The last good timestamp is kept so the UI can print how old the figure is.
  assert.ok(r.fetchedAt?.endsWith("Z"));
});

test("a missing EGP rate is a fallback, never a guess", () => {
  assert.deepEqual(parseRate({ result: "success", rates: { USD: 1 } }, NOW), fallbackRate("no-rate"));
});

test("a non-success body, a zero, a string and garbage all fall back", () => {
  for (const body of [
    { result: "error", rates: { EGP: 47.85 } },
    { result: "success", rates: { EGP: 0 } },
    { result: "success", rates: { EGP: "47.85" } },
    null,
    "nope",
    42,
  ]) {
    const r = parseRate(body, NOW);
    assert.equal(r.source, "fallback");
    assert.equal(r.egpPerUsd, DEMO_EGP_PER_USD);
  }
});

test("a live rate with no update timestamps is still live", () => {
  const r = parseRate({ result: "success", rates: { EGP: 48.1 } }, NOW);
  assert.equal(r.source, "live");
  assert.equal(r.fetchedAt, null);
  assert.equal(r.nextUpdateAt, null);
});
