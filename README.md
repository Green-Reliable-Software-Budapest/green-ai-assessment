# GRS BUD Green AI Assessment

> **In development — scenarios are not independently verified.**

An open-source, evidence-first assessment foundation for Green AI projects. It helps developers compare the operational electricity and estimated carbon of *equivalent useful AI work*, document supporting evidence, and identify missing measurements. It is not a scientific certification, lifecycle assessment, investment valuation or substitute for specialist review.

Maintained as part of the [Green Reliable Software Budapest](https://github.com/Green-Reliable-Software-Budapest) ecosystem. Copyright 2026 Data Immigrant Kft. Licensed under **Apache-2.0**. Hackathon creators retain the licences and rights to their own projects; this repository does **not** redistribute their model weights or datasets.

## What works today

- Beginner-friendly assessment page with a README-style guide and evidence checklist.
- A deterministic operational indicator for 1,000 successful AI tasks, with separate baseline/candidate quality rates.
- Honest treatment of unknown grid intensity, task-quality gates, and unverified assumptions.
- Versioned JSON API, with a registration interface for future assessment modules.
- A source-reviewed *GreenGrid AI* development scenario demonstrating the distinction between reproducible arithmetic and environmental proof.
- Browser-local human-readable Markdown and optional JSON report downloads; **no stored user records**.
- Tests, production build, multi-stage non-root Docker image, CI and a security policy.

## Quick start — Docker

Requirements: Docker Engine 24+ with Compose v2.

```bash
docker compose up --build
```

Open **http://127.0.0.1:8080**.

The container exposes its port only on the host's loopback interface by default. It runs with a read-only filesystem, a non-root user, dropped capabilities, and a 256 MB memory limit. Change the compose port binding only after considering your deployment firewall, TLS reverse proxy and access rules.

### Build the image directly

```bash
docker build -t grsbud/green-ai-assessment:local .
docker run --rm --read-only --cap-drop=ALL --security-opt=no-new-privileges -p 127.0.0.1:8080:8080 grsbud/green-ai-assessment:local
```

The API serves the built frontend. `GET /healthz` provides a health probe.

## Developer setup

Node.js **24 or newer** and npm are required.

```bash
npm ci
npm test
npm run typecheck
npm run build
npm start
```

For frontend development:

```bash
npm run dev:api
# In a second terminal:
npm run dev
```

Visit **http://127.0.0.1:5173**; Vite forwards `/v1` and `/healthz` to the local API.

## What the metric means

The current functional unit is **1,000 successfully completed tasks**. The baseline and candidate must use the same test cohort, definition of success and system boundary:

```text
successful_tasks = requests × (success_rate_percent / 100)
energy_per_1000 = measured_or_estimated_kWh × 1000 / successful_tasks
carbon_per_1000 = energy_per_1000 × grid_intensity_gCO2e_per_kWh
operational_change_percent = 100 × (candidate_energy_per_1000 / baseline_energy_per_1000 − 1)
```

A lower candidate value is **not** an acceptable result if task quality fails a declared threshold. A missing grid factor means *carbon unknown*, not zero. R² and MAE are regression metrics and cannot be entered as successful-task percentages. For forecasting projects, define an appropriate error-tolerance-based functional unit before attempting that comparison.

The method is narrower than [SCI for AI](https://greensoftware.foundation/standards/sci-ai/). It omits embodied hardware, full training and data lifecycle impacts, water, labour and supply-chain effects, rebound, and grid-level avoided emissions. See [method details](docs/METHODOLOGY.md).

## API

The service is stateless and versioned:

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/healthz` | Liveness |
| GET | `/v1/methodology` | Version, boundaries and available modules |
| POST | `/v1/assessments/operational` | Run operational comparison |
| GET | `/v1/examples/greengrid` | Published assumptions recalculated, explicitly unverified |

Example:

```bash
curl -sS http://127.0.0.1:8080/v1/assessments/operational \
  -H 'Content-Type: application/json' -X POST \
  --data '{"baselineKwh":3,"candidateKwh":2.4,"workloadCount":10000,"baselineSuccessPct":98,"candidateSuccessPct":98,"minimumSuccessPct":95,"gridIntensityGPerKwh":280}'
```

Expected change: **−20%** for the *declared input scenario*. See [API contract](docs/API.md).

## Test-driven development

1. Write a failing unit or API-contract test with a known expected result.
2. Implement the smallest correct calculation or module.
3. Run `npm test` and `npm run typecheck`.
4. Review the mathematical assumptions and source/licensing conditions.
5. Run `npm run build` and `docker build .` before merging.

GitHub Actions runs tests, type checking, application build and Docker build on pushes and pull requests. The base suite includes positive, negative, missing-data and quality-regression cases, API validation, payload limits, and plug-in registration.

## Plug-in architecture

The engine is pure TypeScript under `src/lib/`. The API injects modules through the `AssessmentModule` interface defined in `src/server/app.ts`. Modules implement `slug`, `description`, and `run(input)`; they should return transparent, versioned results and may not claim scientific validation without independent evidence.

New modules (e.g. water, resource intensity, labour risk, supply-chain traceability or cost/financial scenarios) are **not implemented**. They need separate protocols, data rights, validation criteria and tests before release. See [architecture](docs/ARCHITECTURE.md).

## Repository map

```text
src/lib/                 Pure assessment engine and reviewed example
src/server/              Stateless versioned HTTP API and static frontend host
src/components/          Reusable React assessment UI and case review
src/web/                 Standalone browser entrypoint and styles
tests/                   Deterministic unit and API integration tests
docs/                    Method, architecture, API and governance
.github/workflows/       CI
Dockerfile / compose.yaml
```

## Contributing and security

Read [CONTRIBUTING.md](CONTRIBUTING.md), [SECURITY.md](SECURITY.md) and [docs/GOVERNANCE.md](docs/GOVERNANCE.md) before submitting code, benchmarks or third-party evidence. Do not post private pilot data, credentials, personal information or licence-restricted datasets in issues or PRs.

## Current release boundary

Version **0.1.0** is a maintained engineering starting point. The API and container are intended for local pilots, development and controlled deployments. No unaudited investor dashboard, payment processing, authentication, user database, model-execution service or automated GitHub ingestion is present.
