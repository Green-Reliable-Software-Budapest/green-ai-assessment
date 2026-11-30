import test from "node:test";
import assert from "node:assert/strict";
import { calculateGreenGridScenario, greenGridMarkdownReview } from "../src/lib/green-grid-assessment.ts";

test("GreenGrid published inference assumptions recompute to 95% conditional reduction", () => {
  const m = calculateGreenGridScenario();
  assert.equal(m.predictions, 43_800_000_000);
  assert.ok(Math.abs(m.baselineKwh - 18_250) < 1e-8);
  assert.ok(Math.abs(m.candidateKwh - 912.5) < 1e-8);
  assert.ok(Math.abs(m.carbonSavedTonnes - 6.935) < 1e-8);
  assert.equal(m.modelledReductionPct, 95);
  assert.ok(m.maeRelativeIncreasePct > 5);
  assert.ok(m.r2DifferencePoints < 0);
});

test("GreenGrid human-readable report labels derived arithmetic and excludes verification claims", () => {
  const report = greenGridMarkdownReview();
  assert.match(report, /modelled operational scenario, not verified avoided emissions/i);
  assert.match(report, /18,250\.00 kWh/);
  assert.match(report, /R² is not a successful-task percentage/);
});
