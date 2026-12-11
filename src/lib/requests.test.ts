import assert from "node:assert/strict";
import test from "node:test";

import { buildRequestSchema, nextOpenDays, toStoredRequest } from "./requests";

test("a request accepts only offered models, showrooms and calendar days", () => {
  const days = nextOpenDays(2, new Date("2026-12-03T20:00:00Z")).map((day) => day.value);
  assert.deepEqual(days, ["2026-12-06", "2026-12-07"]);
  const schema = buildRequestSchema(["bmw-x5"], ["dealer-alexandria"], days);
  const sample = { type: "drive", modelId: "bmw-x5", showroomId: "dealer-alexandria", date: days[0], name: "Test only", phone: "01000000000", consent: true };
  assert.equal(schema.safeParse(sample).success, true);
  assert.equal(schema.safeParse({ ...sample, phone: "٠١٠٠٠٠٠٠٠٠٠" }).success, true);
  assert.equal(schema.safeParse({ ...sample, date: "2026-99-99" }).success, false);
  assert.equal(schema.safeParse({ ...sample, modelId: "missing" }).success, false);
  assert.equal(schema.safeParse({ ...sample, consent: false }).success, false);
});

test("stored records retain only non-personal demo fields", () => {
  assert.deepEqual(toStoredRequest({ reference: "PM-TD-000001", at: "2026-12-06T00:00:00Z", modelId: "bmw-x5", name: "Sample", phone: "01000000000" }), {
    reference: "PM-TD-000001", at: "2026-12-06T00:00:00Z", type: "drive", modelId: "bmw-x5", showroomId: "", date: "",
  });
});
