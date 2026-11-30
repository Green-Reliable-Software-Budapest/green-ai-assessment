import assert from "node:assert/strict";
import test from "node:test";
import { calculateOperationalComparison, parseNumberField, type OperationalInputs } from "../src/lib/green-ai-metrics.ts";

const fixture: OperationalInputs = {
  baselineKwh: 3,
  candidateKwh: 2.4,
  workloadCount: 10000,
  baselineSuccessPct: 98,
  candidateSuccessPct: 98,
  minimumSuccessPct: 95,
  gridIntensityGPerKwh: 280,
};
function approx(actual: number | null, expected: number, tolerance = 0.00001) {
  assert.notEqual(actual, null);
  assert.ok(Math.abs(actual! - expected) < tolerance, `${actual} != ${expected}`);
}

test("1. Known 20% operational reduction with equal successful-task rates", () => {
  const result = calculateOperationalComparison(fixture);
  assert.equal(result.ok, true);
  if (!result.ok) return;
  approx(result.metrics.baselineKwhPerThousand, 0.30612244898);
  approx(result.metrics.candidateKwhPerThousand, 0.24489795918);
  approx(result.metrics.baselineGco2ePerThousand, 85.7142857143);
  approx(result.metrics.candidateGco2ePerThousand, 68.5714285714);
  approx(result.metrics.operationalChangePct, -20);
  assert.equal(result.metrics.qualifiedReduction, true);
});

test("2. Lower candidate accuracy fails the quality gate despite lower energy", () => {
  const result = calculateOperationalComparison({ ...fixture, candidateSuccessPct: 90 });
  assert.equal(result.ok, true);
  if (!result.ok) return;
  approx(result.metrics.candidateGco2ePerThousand, 74.6666666667);
  approx(result.metrics.operationalChangePct, -12.8888888889);
  assert.equal(result.metrics.qualityGatePassed, false);
  assert.equal(result.metrics.qualifiedReduction, false);
});

test("3. Missing grid intensity yields energy comparison but no carbon claim", () => {
  const result = calculateOperationalComparison({ ...fixture, gridIntensityGPerKwh: null });
  assert.equal(result.ok, true);
  if (!result.ok) return;
  approx(result.metrics.baselineKwhPerThousand, 0.30612244898);
  approx(result.metrics.candidateKwhPerThousand, 0.24489795918);
  assert.equal(result.metrics.baselineGco2ePerThousand, null);
  assert.equal(result.metrics.candidateGco2ePerThousand, null);
});

test("4. Higher candidate energy is reported as a 10% regression", () => {
  const result = calculateOperationalComparison({ ...fixture, candidateKwh: 3.3 });
  assert.equal(result.ok, true);
  if (!result.ok) return;
  approx(result.metrics.candidateGco2ePerThousand, 94.2857142857);
  approx(result.metrics.operationalChangePct, 10);
  assert.equal(result.metrics.qualifiedReduction, false);
});

test("Invalid, empty and impossible inputs are rejected rather than treated as zero", () => {
  assert.equal(Number.isNaN(parseNumberField("")), true);
  for (const invalid of [
    { workloadCount: 0 }, { workloadCount: 1.5 }, { baselineKwh: -1 },
    { baselineSuccessPct: 0 }, { candidateSuccessPct: 101 },
    { minimumSuccessPct: Number.NaN }, { gridIntensityGPerKwh: -1 },
  ]) {
    const result = calculateOperationalComparison({ ...fixture, ...invalid });
    assert.equal(result.ok, false, JSON.stringify(invalid));
  }
});
