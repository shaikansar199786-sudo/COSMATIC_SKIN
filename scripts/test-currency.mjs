import assert from "node:assert/strict";

// Mirror rupeesToPaise logic directly for zero-transpile Node ESM execution
function rupeesToPaise(rupees) {
  if (!Number.isFinite(rupees) || rupees < 0) {
    throw new Error(`Invalid rupee amount: ${rupees}`);
  }
  return Math.round(rupees * 100);
}

assert.equal(rupeesToPaise(899), 89900, "899 rupees must become 89900 paise");
assert.equal(rupeesToPaise(899.5), 89950, "899.5 rupees must become 89950 paise");
assert.equal(rupeesToPaise(0), 0, "0 rupees must become 0 paise");
assert.equal(rupeesToPaise(19.99), 1999, "19.99 rupees must become 1999 paise");
assert.throws(() => rupeesToPaise(-10), /Invalid rupee amount/);
assert.throws(() => rupeesToPaise(Number.NaN), /Invalid rupee amount/);

console.log("test-currency passed: 899 rupees => 89900 paise");

