import { test } from "node:test";
import assert from "node:assert/strict";
import { calculate, example } from "../site/engine.js";
const [options, rows] = example;
test("worked example", () => {
  const result = calculate(options, rows);
  assert.equal(result[0], "15.00");
  assert.equal(result[2].length, rows.length);
});
test("row boundaries", () => {
  assert.throws(() => calculate(options, []));
  assert.throws(() => calculate(options, Array(51).fill(rows[0])));
  assert.equal(calculate(options, Array(50).fill(rows[0]))[2].length, 50);
});
test("reject missing or malformed values", () => {
  for (const v of [
    "",
    null,
    NaN,
    "-1",
    "1e4",
    "0.0000001",
    "1,000",
    "9".repeat(40),
  ]) {
    assert.throws(() => calculate([v], rows));
    assert.throws(() => calculate(options, [[v]]));
  }
});
test("domain boundaries", () => {
  assert.throws(() => calculate([1, 30], [[1, 25]]));
  assert.equal(calculate([0.005, 1], [[1000, 1]])[0], "0.01");
  assert.equal(calculate([0, 30], [[1000, 24]])[0], "0.00");
});

test("reject malformed shapes and preserve the original inputs", () => {
  const copy = structuredClone(example);
  assert.throws(() => calculate([], rows));
  assert.throws(() => calculate(options, new Array(1)));
  assert.throws(() => calculate(options, [[...rows[0], 1]]));
  const invalid = structuredClone(rows);
  invalid[0][0] = [invalid[0][0]];
  assert.throws(() => calculate(options, invalid));
  calculate(options, rows);
  assert.deepEqual(example, copy);
});

test("Equivalent energy use", () => {
  const cost = (row) => calculate([0.25, 30], [row])[0];
  assert.equal(cost([100, 10]), "7.50");
  assert.equal(cost([2000, 0.5]), "7.50");
});
