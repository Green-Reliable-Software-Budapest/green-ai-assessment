"use client";

import { useMemo, useState } from "react";
import { ArrowUpRight, Calculator, Check, ClipboardCheck, Download, FlaskConical, Lightbulb, Mail, ShieldCheck } from "lucide-react";
import { calculateOperationalComparison, GREEN_AI_METHOD, GREEN_AI_METHOD_VERSION, parseNumberField } from "../lib/green-ai-metrics";
import { downloadAssessmentText } from "../lib/green-ai-download";
import GreenGridCaseStudy from "./green-grid-case-study";
import "./green-ai-view.css";

const evidenceNames = [
  "Workload, functional unit and comparable test conditions",
  "Measured energy and the measurement procedure",
  "Grid factor source, location and time window (if carbon is estimated)",
  "Both models' task-quality tests and acceptance threshold",
  "Reproducible method, system boundary and results",
];
type EvidenceRecord = { declared: boolean; reference: string };
const blankEvidence = (): EvidenceRecord[] => evidenceNames.map(() => ({ declared: false, reference: "" }));
function markdownCell(value: string) {
  return value.replace(/[\\|<>]/g, character => "\\" + character).replace(/[\r\n]/g, " ").trim() || "Not supplied";
}

function Numeric({ label, value, setValue, unit, hint }: {
  label: string; value: string; setValue: (v: string) => void; unit: string; hint: string;
}) {
  return <label className="metric-field">
    <span>{label}</span>
    <div><input inputMode="decimal" type="number" min="0" step="any" value={value} onChange={e => setValue(e.target.value)} /><small>{unit}</small></div>
    <em>{hint}</em>
  </label>;
}

export default function GreenAiView() {
  const [baseline, setBaseline] = useState("3.0");
  const [candidate, setCandidate] = useState("2.4");
  const [requests, setRequests] = useState("10000");
  const [intensity, setIntensity] = useState("");
  const [baselineSuccess, setBaselineSuccess] = useState("98");
  const [candidateSuccess, setCandidateSuccess] = useState("98");
  const [qualityMinimum, setQualityMinimum] = useState("95");
  const [factorSource, setFactorSource] = useState("");
  const [factorContext, setFactorContext] = useState("");
  const [projectName, setProjectName] = useState("");
  const [projectSource, setProjectSource] = useState("");
  const [taskDefinition, setTaskDefinition] = useState("");
  const [measurementBoundary, setMeasurementBoundary] = useState("");
  const [evidence, setEvidence] = useState<EvidenceRecord[]>(blankEvidence);
  const [exampleActive, setExampleActive] = useState(true);
  const [company, setCompany] = useState("");
  const [contact, setContact] = useState("");
  const [workload, setWorkload] = useState("");

  function change(setter: (value: string) => void) {
    return (value: string) => { setter(value); setExampleActive(false); };
  }
  const inputs = useMemo(() => ({
    baselineKwh: parseNumberField(baseline),
    candidateKwh: parseNumberField(candidate),
    workloadCount: parseNumberField(requests),
    baselineSuccessPct: parseNumberField(baselineSuccess),
    candidateSuccessPct: parseNumberField(candidateSuccess),
    minimumSuccessPct: parseNumberField(qualityMinimum),
    gridIntensityGPerKwh: intensity.trim() ? parseNumberField(intensity) : null,
  }), [baseline, candidate, requests, baselineSuccess, candidateSuccess, qualityMinimum, intensity]);
  const result = useMemo(() => calculateOperationalComparison(inputs), [inputs]);
  const readiness = evidence.filter(item => item.declared && item.reference.trim()).length;
  const factorDocumented = !!factorSource.trim() && !!factorContext.trim();
  const taskDefined = !!taskDefinition.trim();
  const carbonAvailable = result.ok && result.metrics.baselineGco2ePerThousand !== null;
  const percentDisplay = result.ok
    ? `${result.metrics.operationalChangePct > 0 ? "+" : ""}${result.metrics.operationalChangePct.toFixed(1)}%`
    : "—";

  function loadWorkedExample() {
    setBaseline("3"); setCandidate("2.4"); setRequests("10000"); setIntensity("280");
    setBaselineSuccess("98"); setCandidateSuccess("98"); setQualityMinimum("95");
    setFactorSource(""); setFactorContext(""); setEvidence(blankEvidence()); setExampleActive(true);
  }

  function exportReport(format: "markdown" | "json") {
    if (!result.ok) return;
    const payload = {
      title: "GRS BUD Green AI operational comparison — self-reported export",
      method: GREEN_AI_METHOD,
      methodVersion: GREEN_AI_METHOD_VERSION,
      generatedUtc: new Date().toISOString(),
      exampleValuesOnly: exampleActive,
      status: "Unverified self-report, not an SCI for AI result or certification",
      functionalUnit: "1,000 successful tasks",
      project: {
        name: projectName.trim() || null,
        source: projectSource.trim() || null,
        successfulTaskDefinition: taskDefinition.trim() || null,
        measurementBoundary: measurementBoundary.trim() || null,
      },
      sameWorkloadAndGridAssumed: true,
      inputs,
      gridFactorProvenance: { publisherOrReference: factorSource.trim() || null, locationAndTime: factorContext.trim() || null, documented: factorDocumented },
      output: result.metrics,
      qualityGate: !taskDefined ? "Uninterpretable: successful-task definition missing" : result.metrics.qualityGatePassed ? "Pass by declared threshold" : "Fail: no qualified reduction claim",
      evidence: evidence.map((item, index) => ({ requirement: evidenceNames[index], declared: item.declared, reference: item.reference.trim() || null, documented: Boolean(item.declared && item.reference.trim()) })),
      evidenceDocumented: readiness,
      evidenceRequirements: evidenceNames.length,
      exclusions: ["Embodied hardware impacts", "Water use", "Supply chain and labour", "Rebound effects", "Full lifecycle assessment"],
      privacy: "Generated in this browser; the calculator did not upload or store these values.",
    };
    if (format === "json") {
      downloadAssessmentText("grs-bud-green-ai-assessment-v0.2.json", JSON.stringify(payload, null, 2), "application/json");
      return;
    }
    const r = result.metrics;
    const rows = [
      ["Baseline energy (kWh)", String(inputs.baselineKwh)],
      ["Candidate energy (kWh)", String(inputs.candidateKwh)],
      ["Requests per run", String(inputs.workloadCount)],
      ["Baseline pass rate", inputs.baselineSuccessPct + "%"],
      ["Candidate pass rate", inputs.candidateSuccessPct + "%"],
      ["Minimum acceptable pass rate", inputs.minimumSuccessPct + "%"],
      ["Grid factor (gCO₂e/kWh)", inputs.gridIntensityGPerKwh === null ? "Unavailable" : String(inputs.gridIntensityGPerKwh)],
      ["Grid factor publisher/reference", markdownCell(factorSource)],
      ["Grid region / time", markdownCell(factorContext)],
    ];
    const report = [
      "# GRS BUD Green AI assessment — operational comparison",
      "",
      "**Method:** " + GREEN_AI_METHOD + " v" + GREEN_AI_METHOD_VERSION,
      "**Generated:** " + payload.generatedUtc,
      "**Status:** Unverified self-report; not a standard-aligned SCI for AI result, lifecycle assessment, certification or investment valuation.",
      "**Origin:** " + (exampleActive ? "Illustrative data, not real measurements" : "User-entered values, not independently verified"),
      "",
      "## Project context",
      "| Field | Detail |",
      "| --- | --- |",
      `| Project / team | ${markdownCell(projectName)} |`,
      `| Repository / evidence URL | ${markdownCell(projectSource)} |`,
      `| Definition of a successful task | ${markdownCell(taskDefinition)} |`,
      `| Measurement boundary | ${markdownCell(measurementBoundary)} |`,
      "",
      "## How to read this report",
      "The comparison covers electricity consumption per 1,000 successful AI tasks on an assumed equivalent workload. Carbon is estimated only when a grid factor was supplied. A quality gate is not proof of equivalence or environmental validity.",
      "",
      "## Inputs and provenance",
      "| Field | Value |",
      "| --- | --- |",
      ...rows.map(([key, value]) => `| ${key} | ${markdownCell(value)} |`),
      "",
      "## Results",
      "| Indicator | Baseline | Candidate |",
      "| --- | ---: | ---: |",
      `| Electricity (kWh / 1,000 successful tasks) | ${r.baselineKwhPerThousand.toFixed(5)} | ${r.candidateKwhPerThousand.toFixed(5)} |`,
      `| Operational carbon (gCO₂e / 1,000 successful tasks) | ${r.baselineGco2ePerThousand === null ? "Not calculated" : r.baselineGco2ePerThousand.toFixed(3)} | ${r.candidateGco2ePerThousand === null ? "Not calculated" : r.candidateGco2ePerThousand.toFixed(3)} |`,
      `| Operational electricity-intensity change | — | ${r.operationalChangePct.toFixed(2)}% |`,
      "",
      "**Quality gate:** " + (!taskDefined ? "Task success has not been defined; no credible quality claim" : r.qualityGatePassed ? "Passed by declared pass rates" : "Failed; do not make a qualified reduction claim"),
      "**Carbon factor status:** " + (inputs.gridIntensityGPerKwh === null ? "Unavailable; carbon uncalculated" : factorDocumented ? "Self-declared source and time; unverified" : "Factor entered, but source/time incomplete"),
      "",
      "## Evidence checklist (declaration + documentary reference required)",
      "| Requirement | Documentary status | Reference |",
      "| --- | --- | --- |",
      ...evidence.map((entry, index) => `| ${markdownCell(evidenceNames[index])} | ${entry.declared && entry.reference.trim() ? "Documented (self-declared)" : "Missing"} | ${markdownCell(entry.reference)} |`),
      "",
      "**Documentary completeness:** " + readiness + " / " + evidenceNames.length + "; this is not a quality or impact score.",
      "",
      "## Important exclusions and next steps",
      "- No embodied hardware, water, labour, supply-chain, rebound or lifecycle impacts are calculated.",
      "- Independently verify metering, workloads, accuracy definitions, region and time of carbon factor and reproducibility.",
      "- Never infer economic value, avoided grid emissions or certification from this operational ratio.",
      "- For regression/forecasting tasks measured using R² or MAE, use a task-specific assessment; R² is not successful-task rate.",
      "",
      "Generated in the browser; this calculator did not transmit or persist the information. Review any confidential evidence references before sharing.",
    ].join("\n");
    downloadAssessmentText("GRS-BUD-Green-AI-assessment.md", report, "text/markdown;charset=utf-8");
  }

  function apply() {
    if (!company.trim() || !contact.trim() || !workload.trim()) return;
    const subject = `GRS BUD Green AI pilot application — ${company.trim()}`;
    const body = `Company / team: ${company.trim()}\nContact: ${contact.trim()}\nAI workload / use case: ${workload.trim()}\n\nWe would like to discuss a Green AI measurement pilot. Please send the current scope, pricing and evidence requirements.`;
    window.location.href = `mailto:hello@dataimmigrant.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  }

  return <>
    <div className="page-heading">
      <span className="section-kicker">GREEN AI SOLUTIONS · OPEN PILOT · METHOD v{GREEN_AI_METHOD_VERSION}</span>
      <h1>Understand, assess, improve.</h1>
      <p>A Green AI assessment tool in development for AI developers and project teams. Start with the method, review an illustrative evidence-assessment case, then enter your own project information. No prior carbon-accounting experience required.</p>
    </div>
    <section className="assessment-readme" id="getting-started">
      <div className="readme-intro"><span className="micro">README · START HERE</span><h2>How does a Green AI assessment work?</h2><p>An assessment asks whether a system performs a <strong>useful, comparable task</strong> with fewer resources, how trustworthy that claim is, and what remains unknown. This release offers a narrow operational comparison and an evidence-review example. It does not award an overall environmental score.</p></div>
      <div className="readme-steps">
        <article><span>01 · DEFINE</span><h3>Describe the task</h3><p>What does the AI do? What is the baseline? Choose a functional unit (such as 1,000 completed predictions) and a quality requirement appropriate to the task.</p></article>
        <article><span>02 · MEASURE</span><h3>Record the boundary</h3><p>Measure comparable energy use, record the test hardware, task volume and location/time of the electricity factor. If values are estimates, disclose their assumptions.</p></article>
        <article><span>03 · VERIFY</span><h3>Check usefulness and evidence</h3><p>Compare task quality separately from efficiency. Record sources and missing dimensions; do not mark guessed values as measured or translate R² into accuracy.</p></article>
        <article><span>04 · DOCUMENT</span><h3>Export a review</h3><p>Download a readable Markdown report for your repository and team. Share with maintainers or reviewers, resolve evidence gaps and repeat measurements.</p></article>
      </div>
      <div className="readme-faq">
        <details><summary>What is a functional unit?</summary><p>The unit of useful work to which environmental impact is normalised. For a classifier, this could be 1,000 correctly classified images; for a demand forecaster, it could be 1,000 forecasts meeting a predefined error tolerance. The unit must fit the actual system.</p></details>
        <details><summary>What if my model uses R² or MAE instead of accuracy?</summary><p>R² and mean absolute error are regression-quality measures, not pass/fail percentages. The numeric calculator below currently works only when a genuine successful-task rate can be supplied for each run. For regression-only projects, begin with a documentary review like GreenGrid and define the necessary quality acceptance criterion before making a comparison.</p></details>
        <details><summary>Is this SCI for AI or a full sustainability score?</summary><p>No. Published SCI and SCI for AI methods guide the broader field, but this tool covers only a subset of operational energy/carbon. Embodied hardware emissions, water, labour, supply chains, downstream use and rebound need separate, correctly implemented methods and suitable evidence.</p></details>
        <details><summary>Why a Markdown report instead of JSON?</summary><p>Markdown is readable, versionable on GitHub and easy for people to comment on. The optional JSON export retains structured fields for developers and future automated analysis. Both are downloaded locally, without sending the calculator inputs to DI.</p></details>
      </div>
      <div className="readme-navigation"><a href="#greengrid-case">View an assessment in development</a><a href="#workload-calculator">Assess a pass/fail workload</a></div>
    </section>
    <GreenGridCaseStudy />
    <div className="assessment-summary">
      <div><FlaskConical size={22} /><strong>Operational estimate</strong><p>Compare measured or declared energy per 1,000 successful tasks; carbon requires a grid factor.</p></div>
      <div><ShieldCheck size={22} /><strong>Quality gate</strong><p>Test baseline and candidate accuracy separately against a declared threshold.</p></div>
      <div><ClipboardCheck size={22} /><strong>Evidence first</strong><p>Documented references count toward readiness; no automated certification.</p></div>
    </div>
    <div className="assessment-grid">
      <section className="assessment-panel" id="workload-calculator">
        <div className="section-title"><div><span className="micro">YOUR OWN ASSESSMENT · PASS/FAIL TASKS ONLY</span><h2><Calculator size={22} /> Enter your measurements</h2></div></div>
        <div className="metric-example-banner">
          <div>
            <strong>{exampleActive ? "Illustrative numbers — not measurements" : "Your entered numbers — not independently verified"}</strong>
            <p>Results assume a comparable workload, task definition, measurement boundary and grid supply.</p>
          </div>
          <button type="button" onClick={loadWorkedExample}>Load known example</button>
        </div>
        <p className="metric-explain">Record both test runs independently. A reduction is only qualified if <strong>both</strong> pass the quality threshold. The comparison is normalised by each run&apos;s successful tasks.</p>
        <div className="assessment-project-context">
          <strong>First, describe your project</strong>
          <p>These details make the result understandable to someone who has never seen your code. The repository link is recorded as evidence; this calculator does not automatically inspect it.</p>
          <div className="metric-source-grid">
            <label>Project or team name<input value={projectName} onChange={e => setProjectName(e.target.value)} placeholder="e.g. crop disease classifier" /></label>
            <label>Repository or documentation URL<input value={projectSource} onChange={e => setProjectSource(e.target.value)} placeholder="https://github.com/..." /></label>
            <label>What counts as a successful task?<input value={taskDefinition} onChange={e => setTaskDefinition(e.target.value)} placeholder="e.g. correctly classified image" /></label>
            <label>What hardware / steps are measured?<input value={measurementBoundary} onChange={e => setMeasurementBoundary(e.target.value)} placeholder="e.g. server GPU inference, no preprocessing" /></label>
          </div>
        </div>
        <div className="metric-inputs">
          <Numeric label="Baseline run energy" value={baseline} setValue={change(setBaseline)} unit="kWh" hint="Total electricity for the baseline test" />
          <Numeric label="Candidate run energy" value={candidate} setValue={change(setCandidate)} unit="kWh" hint="Total electricity for the candidate test" />
          <Numeric label="Requests per run" value={requests} setValue={change(setRequests)} unit="requests" hint="Equal test size and comparable task mix" />
          <Numeric label="Grid carbon intensity (optional)" value={intensity} setValue={change(setIntensity)} unit="gCO₂e/kWh" hint="Leave blank if unknown; unknown is not zero" />
          <Numeric label="Baseline successful-task rate" value={baselineSuccess} setValue={change(setBaselineSuccess)} unit="%" hint="Baseline pass rate on the test set" />
          <Numeric label="Candidate successful-task rate" value={candidateSuccess} setValue={change(setCandidateSuccess)} unit="%" hint="Candidate pass rate using the same test" />
          <Numeric label="Minimum acceptable success rate" value={qualityMinimum} setValue={change(setQualityMinimum)} unit="%" hint="Declare the pass threshold before comparing" />
        </div>
        <div className="metric-provenance">
          <strong>Grid-factor provenance</strong>
          <p>Required to make a carbon figure traceable; this does not independently validate a factor.</p>
          <div className="metric-source-grid">
            <label>Publisher / source URL or reference<input value={factorSource} onChange={e => setFactorSource(e.target.value)} placeholder="e.g. official grid data source" /></label>
            <label>Grid region and applicable time window<input value={factorContext} onChange={e => setFactorContext(e.target.value)} placeholder="e.g. country, date and hour range" /></label>
          </div>
        </div>
        <div className="metric-results" aria-live="polite">
          {result.ok ? <>
            <div><span>Baseline {carbonAvailable ? "carbon" : "electricity"}</span><strong>{carbonAvailable ? result.metrics.baselineGco2ePerThousand!.toFixed(2) : result.metrics.baselineKwhPerThousand.toFixed(3)} <small>{carbonAvailable ? "gCO₂e" : "kWh"} / 1,000 successful tasks</small></strong></div>
            <div><span>Candidate {carbonAvailable ? "carbon" : "electricity"}</span><strong>{carbonAvailable ? result.metrics.candidateGco2ePerThousand!.toFixed(2) : result.metrics.candidateKwhPerThousand.toFixed(3)} <small>{carbonAvailable ? "gCO₂e" : "kWh"} / 1,000 successful tasks</small></strong></div>
            <div className="result-change"><span>Operational change</span><strong>{percentDisplay}<small>{!taskDefined ? "Task success not defined" : result.metrics.qualifiedReduction ? "Lower intensity; declared quality gate passed" : result.metrics.qualityGatePassed ? "No reduction detected" : "Quality gate failed"}</small></strong></div>
          </> : <p role="alert">{result.errors.join(" ")}</p>}
        </div>
        <div className="metric-outcome" aria-live="polite">
          {result.ok && <>
            <span className={result.metrics.qualityGatePassed && taskDefined ? "status-positive" : "status-warning"}>{!taskDefined ? "⚠ Define a successful task before interpreting quality" : result.metrics.qualityGatePassed ? "✓ Declared numerical quality gate passed" : "⚠ Quality gate failed — no qualified green claim"}</span>
            <span>{carbonAvailable ? factorDocumented ? "Carbon estimate: factor source declared, not independently validated" : "Carbon estimate: grid factor source / time missing" : "Carbon not calculated: grid factor unavailable"}</span>
          </>}
        </div>
        <div className="metric-export-row">
          <button type="button" onClick={() => exportReport("markdown")} disabled={!result.ok}><Download size={15} /> Download readable report (.md)</button>
          <button type="button" className="metric-json-button" onClick={() => exportReport("json")} disabled={!result.ok}>Developer export (.json)</button>
          <small>Both files are generated in your browser. The calculator does not upload or store your inputs.</small>
        </div>
        <p className="metric-caveat">Method {GREEN_AI_METHOD_VERSION}: operational energy and optional carbon estimate, not a verified SCI for AI score, product rating, lifecycle assessment, investment valuation or certification. Labour, water, embodied hardware, supply-chain impacts and rebound are outside this release. Published methods exist for other dimensions, but unmeasured effects are <strong>not</strong> assumed to be zero.</p>
      </section>
      <aside className="assessment-side">
        <div className="assessment-panel evidence-panel">
          <span className="micro">DOCUMENTED EVIDENCE · {readiness} OF {evidenceNames.length}</span>
          <h2>Can someone reproduce this?</h2>
          <p>For each item, tick only if you have supporting evidence, then enter its document, URL or measurement reference. References are self-declared, not reviewed by DI.</p>
          <div className="readiness-track"><div style={{ width: `${readiness * 20}%` }} /></div>
          <div className="evidence-options">
            {evidenceNames.map((item, i) => <div className="evidence-record" key={item}>
              <label>
                <input type="checkbox" checked={evidence[i].declared} onChange={() => setEvidence(previous => previous.map((v, index) => index === i ? { ...v, declared: !v.declared } : v))} />
                <span className="evidence-check">{evidence[i].declared && <Check size={13} />}</span>
                <span>{item}</span>
              </label>
              <input aria-label={`Evidence reference for ${item}`} value={evidence[i].reference} onChange={e => setEvidence(previous => previous.map((v, index) => index === i ? { ...v, reference: e.target.value } : v))} placeholder="Evidence URL or document ID" />
              {evidence[i].declared && !evidence[i].reference.trim() && <small>Reference needed to count as documented</small>}
            </div>)}
          </div>
          <p className="evidence-disclaimer">0–5 measures documentary completeness, <strong>not</strong> environmental performance, independent verification or scientific validity.</p>
        </div>
        <div className="method-link method-callout"><Lightbulb size={20} /><span><strong>Three distinct checks</strong><small>Method available: published approaches exist. Data available: show what was measured and what is missing. Validity: correct application needs independent review.</small></span></div>
        <a className="method-link" href="https://greensoftware.foundation/standards/sci-ai/" target="_blank" rel="noopener noreferrer"><Lightbulb size={20} /><span><strong>External science and standards</strong><small>SCI for AI is a reference point; this independent pilot does not claim compliance or certification.</small></span><ArrowUpRight size={17} /></a>
      </aside>
    </div>
    <section className="pilot-section">
      <div className="pilot-header"><div><span className="micro">COMPANY TESTER RECRUITMENT</span><h2>Apply for a Green AI pilot</h2><p>We are seeking teams with a real AI workload and willingness to share evidence under an agreed scope. This form prepares an email; it does not silently store your details.</p></div><span>OPEN FOR<br />EXPRESSIONS<br />OF INTEREST</span></div>
      <form onSubmit={e => { e.preventDefault(); apply(); }} className="pilot-form">
        <label>Company / team<input required value={company} onChange={e => setCompany(e.target.value)} placeholder="Organisation name" /></label>
        <label>Contact email<input type="email" required value={contact} onChange={e => setContact(e.target.value)} placeholder="you@company.com" /></label>
        <label className="wide">AI workload you want to assess<textarea required value={workload} onChange={e => setWorkload(e.target.value)} rows={3} placeholder="e.g. farm-image inference, crop advisory model, retrieval search..." /></label>
        <button className="primary-button" type="submit"><Mail size={17} /> Prepare pilot application email</button>
        <a href="mailto:hello@dataimmigrant.com?subject=Suggest%20a%20change%20to%20GRS%20Green%20AI%20metric" className="pilot-feedback">Improve this metric <ArrowUpRight size={16} /></a>
      </form>
    </section>
  </>;
}
