/**
 * Source-reviewed GreenGrid AI HACK4EARTH 2025 scenario (30 Nov 2026).
 * No models were executed; these are recalculations of repository assumptions.
 */
export const GREEN_GRID_SOURCE = "https://github.com/Mohammed-Mehedi-Masum/GreenGrid-AI-HACK4EARTH-2025";
export const GREEN_GRID_REVIEWED_COMMIT = "e94e8467d0e51c87b8198bea7d4663692b093153";
export const GREEN_GRID_ASSUMPTIONS = {
  devices: 5_000_000,
  predictionsPerDevicePerYear: 8_760,
  processorWatts: 15,
  baselineInferenceMs: 100,
  candidateInferenceMs: 5,
  gridCarbonKgPerKwh: 0.4,
  baselineR2: 0.9164865750448324,
  candidateR2: 0.9105684597599703,
  baselineMaeMw: 1543.9603887396427,
  candidateMaeMw: 1629.0422286607752,
} as const;

export function calculateGreenGridScenario() {
  const a = GREEN_GRID_ASSUMPTIONS;
  const predictions = a.devices * a.predictionsPerDevicePerYear;
  const baselineKwh = predictions * a.processorWatts / 1000 * (a.baselineInferenceMs / 1000 / 3600);
  const candidateKwh = predictions * a.processorWatts / 1000 * (a.candidateInferenceMs / 1000 / 3600);
  const baselineCarbonTonnes = baselineKwh * a.gridCarbonKgPerKwh / 1000;
  const candidateCarbonTonnes = candidateKwh * a.gridCarbonKgPerKwh / 1000;
  return {
    predictions,
    baselineKwh, candidateKwh,
    baselineCarbonTonnes, candidateCarbonTonnes,
    energySavedKwh: baselineKwh - candidateKwh,
    carbonSavedTonnes: baselineCarbonTonnes - candidateCarbonTonnes,
    modelledReductionPct: (1 - candidateKwh / baselineKwh) * 100,
    r2DifferencePoints: (a.candidateR2 - a.baselineR2) * 100,
    maeRelativeIncreasePct: (a.candidateMaeMw / a.baselineMaeMw - 1) * 100,
  };
}

export function greenGridMarkdownReview(reviewedAt = "2026-11-30") {
  const a = GREEN_GRID_ASSUMPTIONS;
  const r = calculateGreenGridScenario();
  const formatted = (value: number, digits = 2) => value.toLocaleString("en-US", { minimumFractionDigits: digits, maximumFractionDigits: digits });
  return `# Green AI assessment — GreenGrid AI (HACK4EARTH 2025)

**Review date:** ${reviewedAt}
**Evidence:** Public repository review only. No model execution, hardware monitoring, grid-operator evaluation or independent scientific certification.
**Source:** ${GREEN_GRID_SOURCE}
**Reviewed source revision:** ${GREEN_GRID_REVIEWED_COMMIT}
**Software licence:** MIT, copyright 2025 Mohammed Mehedi Masum (see repository LICENSE). Dataset rights not independently verified.
**Verdict:** Promising lightweight forecasting demonstration; modelled operational scenario, not verified avoided emissions.

## Project and boundary

RandomForest versus Ridge regression for PJM electricity-demand forecasting. The comparison below considers **inference electricity only** with a hypothetical deployment of ${r.predictions.toLocaleString("en-US")} annual predictions. It does not include training, device idle/standby use, deployment infrastructure, lifecycle emissions, water, labour, supply-chain impacts or rebound.

## Assumptions

| Input | Value | Evidence status |
| --- | --- | --- |
| Deployment devices | ${a.devices.toLocaleString("en-US")} | Scenario assumption |
| Predictions per device per year | ${a.predictionsPerDevicePerYear.toLocaleString("en-US")} | Scenario assumption |
| CPU power during each inference | ${a.processorWatts} W | Assumed, not metered |
| Baseline prediction duration | ${a.baselineInferenceMs} ms | Repo-reported; independent benchmark pending |
| Ridge prediction duration | ${a.candidateInferenceMs} ms | Repo-reported; independent benchmark pending |
| Grid carbon factor | ${a.gridCarbonKgPerKwh} kgCO₂/kWh | Generic assumption; location/time matching pending |

## Recomputed inference scenario

Energy = predictions × power (kW) × inference duration (hours).
Operational carbon = energy (kWh) × assumed grid factor (kgCO₂/kWh).

| Result | RandomForest | Ridge |
| --- | ---: | ---: |
| Annual electricity | ${formatted(r.baselineKwh)} kWh | ${formatted(r.candidateKwh)} kWh |
| Annual operational carbon | ${r.baselineCarbonTonnes.toFixed(3)} t | ${r.candidateCarbonTonnes.toFixed(3)} t |
| R² (repository metadata) | ${a.baselineR2.toFixed(4)} | ${a.candidateR2.toFixed(4)} |
| Mean absolute error | ${a.baselineMaeMw.toFixed(2)} MW | ${a.candidateMaeMw.toFixed(2)} MW |

Conditional result: ${formatted(r.energySavedKwh)} kWh and ${r.carbonSavedTonnes.toFixed(3)} t CO₂ saved annually, or **${r.modelledReductionPct.toFixed(1)}%**, **only if** all stated runtime, power, volume and grid-factor assumptions hold in real deployment.

## Quality

R² changes by ${r.r2DifferencePoints.toFixed(3)} percentage points; MAE rises ${r.maeRelativeIncreasePct.toFixed(2)}%. R² is not a successful-task percentage. A grid-operator-approved forecast-error tolerance and independent out-of-sample tests are required before declaring the lower-power model fit for purpose. Do **not** enter R² × 100 into a calculator intended for pass/fail success rates.

## Evidence and risk register

| Check | Current status | Next evidence |
| --- | --- | --- |
| Scope and functional unit | Documented scenario | Name device, batch size, latency and system boundary |
| Energy measurement | Estimated from 15 W assumption | Repeat timed tests with power monitoring; include idle/CPU/system overhead |
| Grid factor | General 0.4 kg/kWh assumption | Dated regional source and deployment-specific timing |
| Quality | R² and MAE published | Quality threshold approved for this forecasting task |
| Reproducibility | Notebook, data and scripts supplied | Independent clean-environment execution, pinned dependencies, resolves inconsistencies |
| Wider grid benefit | 295,650 t claim from assumed 3% forecast improvement | Causal counterfactual, operational grid evidence, grid engineering review |

## Internal inconsistencies found

1. FOOTPRINT.md's worked runtime/energy text differs by approximately 1,000× from README, notebook and evidence.csv; its 99.5% statement conflicts with the 95% scenario.
2. impact_math.csv medium-case electricity and CO₂ savings differ from the main notebook/README figures; its Total_Impact_CO2_tonnes field is inconsistent with the large grid-benefit claim.
3. FOOTPRINT.md describes different R²/MAE comparisons from pipeline_info.json and the main README. Resolve which model runs were saved.
4. requirements.txt uses lower bounds (>=), not exact pinned versions as claimed in README.
5. The 295,650-tonne grid-optimization claim assumes an additional 3% forecast improvement that is not established by the reported comparison (candidate error is higher).

## Decision

**Conditional operational efficiency hypothesis: supported by arithmetic.**
**Measured emissions reduction: not demonstrated by the reviewed evidence.**
**Quality-preserving substitution: not yet established.**
**Wider grid-emissions avoidance: speculative scenario, not verified.**
**Financial value: not assessed; no validated commercial deployment or cost-benefit inputs.**

Recommended next step: reconcile source tables, time both models on target hardware under identical loads, meter electricity, predeclare acceptable MAE and latency, source region-specific carbon factors, and validate the claimed downstream grid benefit independently.

This assessment does not transfer copyright, certify the technology or assert SCI for AI compliance.
`;
}
