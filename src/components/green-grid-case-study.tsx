"use client";

import { AlertCircle, ArrowUpRight, CheckCircle2, Download, FileSearch, Info, ShieldAlert } from "lucide-react";
import { calculateGreenGridScenario, GREEN_GRID_ASSUMPTIONS, GREEN_GRID_REVIEWED_COMMIT, GREEN_GRID_SOURCE, greenGridMarkdownReview } from "../lib/green-grid-assessment";
import { downloadAssessmentText } from "../lib/green-ai-download";

const s = calculateGreenGridScenario();
const a = GREEN_GRID_ASSUMPTIONS;

export default function GreenGridCaseStudy() {
  return <section className="green-grid-case" id="greengrid-case">
    <div className="case-heading">
      <div>
        <span className="micro">REAL REPOSITORY REVIEW · HACK4EARTH 2025</span>
        <h2><FileSearch size={25} /> GreenGrid AI — preliminary assessment</h2>
        <p>We examined the public README, licence, notebook, code, methodology, evidence CSV and model metadata. This is a <strong>documentary and arithmetic review</strong>, not an execution of the author&apos;s models or an independent field validation.</p>
        <a href={GREEN_GRID_SOURCE + "/tree/" + GREEN_GRID_REVIEWED_COMMIT} target="_blank" rel="noopener noreferrer" className="case-source-link">View the creator&apos;s MIT-licensed source at the reviewed revision <ArrowUpRight size={16} /></a>
      </div>
      <span className="case-status-pill">IN DEVELOPMENT<br/><small>Scenario · not verified</small></span>
    </div>

    <div className="case-stat-grid">
      <div><small>Recomputed inference reduction</small><strong>{s.modelledReductionPct.toFixed(1)}%</strong><span>conditional on stated assumptions</span></div>
      <div><small>Electricity in modelled annual scenario</small><strong>{s.baselineKwh.toLocaleString("en-US")} → {s.candidateKwh.toLocaleString("en-US")} <em>kWh</em></strong><span>not power-meter readings</span></div>
      <div><small>Forecast quality trade-off</small><strong>+{s.maeRelativeIncreasePct.toFixed(1)}% <em>MAE</em></strong><span>candidate error increases; acceptability untested</span></div>
    </div>
    <div className="case-verdict">
      <Info size={20} />
      <p><strong>Assessment finding:</strong> The repository supports the arithmetic of a hypothetical 95% inference-energy reduction. It does <strong>not</strong> yet establish metered savings, acceptable real-world forecasting performance, or the claimed 295,650 tonnes of additional grid-emissions avoidance.</p>
    </div>
    <div className="case-evidence-grid">
      <article>
        <h3><CheckCircle2 size={18} /> What the evidence supports</h3>
        <ul>
          <li>Baseline RandomForest and candidate Ridge algorithms are documented.</li>
          <li>Annual scenario: 5 million devices × 8,760 forecasts = 43.8 billion predictions.</li>
          <li>At an assumed 15 W, reported 100 ms versus 5 ms, and 0.4 kgCO₂/kWh: {s.baselineCarbonTonnes.toFixed(2)} versus {s.candidateCarbonTonnes.toFixed(3)} tonnes CO₂/year.</li>
          <li>R²: {a.baselineR2.toFixed(4)} versus {a.candidateR2.toFixed(4)}; MAE: {a.baselineMaeMw.toFixed(2)} versus {a.candidateMaeMw.toFixed(2)} MW.</li>
          <li>Source code and notebooks are made available under an MIT software licence.</li>
        </ul>
      </article>
      <article>
        <h3><ShieldAlert size={18} /> What cannot yet be claimed</h3>
        <ul>
          <li>Electricity was <strong>estimated from assumed power</strong>, not measured using a hardware energy meter.</li>
          <li>The 0.4 kgCO₂/kWh factor lacks a matching deployment region and time window.</li>
          <li>R² is regression model fit, <strong>not</strong> a successful-task percentage; our task-success calculator must not accept it as such.</li>
          <li>Forecast accuracy decreases by R² and MAE; no grid-operator quality threshold is established.</li>
          <li>The claimed wider grid benefit depends on an assumed 3% forecast improvement, not demonstrated by the comparison.</li>
        </ul>
      </article>
    </div>
    <details className="case-details">
      <summary><AlertCircle size={17} /> Specific source inconsistencies to resolve</summary>
      <ol>
        <li><a href={GREEN_GRID_SOURCE + "/blob/main/FOOTPRINT.md"} target="_blank" rel="noopener noreferrer">FOOTPRINT.md</a> has a runtime/energy example roughly 1,000× below the notebook/CSV scenario, and elsewhere says 99.5% instead of 95%.</li>
        <li><a href={GREEN_GRID_SOURCE + "/blob/main/impact_math.csv"} target="_blank" rel="noopener noreferrer">impact_math.csv</a> does not reconcile with the main scenario&apos;s 17,337.5 kWh and 6.935 tonnes of inference savings, and its total-impact units conflict with its grid-impact column.</li>
        <li>README and <a href={GREEN_GRID_SOURCE + "/blob/main/pipeline_info.json"} target="_blank" rel="noopener noreferrer">pipeline_info.json</a> report different MAE/R² values from FOOTPRINT.md; model run provenance needs reconciliation.</li>
        <li><a href={GREEN_GRID_SOURCE + "/blob/main/requirements.txt"} target="_blank" rel="noopener noreferrer">requirements.txt</a> uses minimum package versions, not an exact pinned reproducible environment.</li>
        <li>The dataset&apos;s reuse rights need checking independently from the MIT software licence.</li>
      </ol>
    </details>
    <details className="case-details">
      <summary><Info size={17} /> What would move this project toward scientific or investment readiness?</summary>
      <ol>
        <li>Repeat measurements on target deployment hardware, meter energy and capture run-to-run uncertainty and idle power.</li>
        <li>Define a utility-relevant forecast quality acceptance threshold using MAE, R², latency and independent temporal holdouts.</li>
        <li>Version input data, model artefacts, dependencies and the matched regional grid-emissions factor.</li>
        <li>Demonstrate any grid-level avoided emissions through a credible operational counterfactual, independently of inference savings.</li>
        <li>Only then begin customer discovery, implementation costs, licensing and financial value analysis.</li>
      </ol>
    </details>
    <div className="case-actions">
      <button type="button" onClick={() => downloadAssessmentText("GRS-BUD-GreenGrid-AI-review.md", greenGridMarkdownReview(), "text/markdown;charset=utf-8")}><Download size={17} /> Download complete GreenGrid review (.md)</button>
      <p>Source-linked, human-readable and versionable. We have not modified the creator&apos;s repository.</p>
    </div>
  </section>;
}
