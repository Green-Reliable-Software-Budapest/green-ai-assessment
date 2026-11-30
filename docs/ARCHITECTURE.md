# Architecture, green software constraints, and service evolution

```mermaid
flowchart TD
  Browser["Browser / accessible React UI"] --> API["HTTP API /v1"]
  API --> Registry["Assessment module registry"]
  Registry --> Core["Operational calculation core"]
  Registry -. "future, independently validated" .-> Modules["Water, labour, supply-chain, finance"]
  Browser --> Local["Local Markdown / JSON export"]
```

## Principles

1. **Pure domain core.** Calculations contain no UI, storage or network access; they can be independently tested and reused by other runtimes.
2. **Transparent, bounded assumptions.** The operational module accepts explicit inputs, uses a fixed functional unit, separates quality from energy, and returns missing carbon as null.
3. **Stateless by default.** No database, hidden analytics, third-party SDK, remote inference or object storage. Browser exports are user-initiated.
4. **Composable API.** `createAppHandler` accepts independently implemented `AssessmentModule` objects. New modules can become separate services later without making the core depend on them.
5. **No fabricated precision.** Do not invent grid factors, impact savings, measurements, company valuations or scientific scores.
6. **Minimum-cost operation.** Browser-based arithmetic, cached static assets, no per-request AI model calls, compressed build output, and a single Node runtime image.

## Future microservice integration

Keep the public API namespace stable. If a specialist module requires a different runtime or controlled datasets:

- implement it as a separate container/service with its own tests and method version;
- publish its input/output schema and validation/provenance record;
- integrate through a reviewed adapter, with timeouts, rate limits, authentication and explicit data-transfer consent;
- use a gateway only when the operations genuinely require shared entry/routing;
- isolate investor financial modules behind separate authentication and confidentiality rules.

The current plug-in interface is **in-process**, not a dynamic third-party code loader. No untrusted project code is downloaded or executed by the API.

## Security and operations

The server validates JSON inputs, caps request bodies at 32 KiB, sends security response headers, does not enable cross-origin reads by default and serves only the built frontend directory. The runtime Docker image is non-root; Compose config uses a read-only filesystem and a loopback host binding.

Before any public hosted multi-tenant deployment, add an external TLS terminator, request-rate controls, infrastructure monitoring, dependency and image scanning, vulnerability response, tests for denial-of-service, and a privacy/data-processing review. No claims of independent penetration testing have been made.

## Environmental performance of this service

The design avoids extra remote computation and persistence, but its own electricity and carbon impacts have **not** been measured. Do not call the software carbon-neutral or low-carbon without a reproducible measurement. Future work should benchmark CPU time, memory, network payloads, page transfer size, idle resource use and load-dependent energy consumption.
