import assert from "node:assert/strict";
import test from "node:test";

import { estimate, parseNumber } from "./finance";

test("the illustrative deposit balance divides across the requested term", () => {
  const balance = 6_200_000 - Math.round(6_200_000 * 0.3);
  assert.deepEqual(estimate(balance, 0, 24, "reducing"), {
    loan: 4_340_000,
    monthly: 4_340_000 / 24,
    interest: 0,
    total: 4_340_000,
  });
});

test("invalid terms, principal, and rates cannot produce NaN or Infinity", () => {
  for (const args of [[500, 0, 0], [500, 0, -1], [500, 0, 1.5], [500, -5, 24], [Infinity, 5, 12], [500, NaN, 12]]) {
    assert.deepEqual(estimate(args[0], args[1], args[2], "reducing"), { loan: 0, monthly: 0, interest: 0, total: 0 });
  }
  assert.equal(parseNumber("٢٬٤٥٠٫٥"), 2450.5);
});
