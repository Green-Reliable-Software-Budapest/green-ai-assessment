# Versioned API v1

The standalone service listens on port 8080 by default. It is stateless: requests are validated, calculated and returned; it does not persist inputs or call third parties.

## POST /v1/assessments/operational

```json
{
  "baselineKwh": 3,
  "candidateKwh": 2.4,
  "workloadCount": 10000,
  "baselineSuccessPct": 98,
  "candidateSuccessPct": 98,
  "minimumSuccessPct": 95,
  "gridIntensityGPerKwh": 280
}
```

All numerical fields must be JSON numbers (not strings). `gridIntensityGPerKwh` is nullable/optional; missing means unknown. `workloadCount` must be a positive whole number. Baseline energy must be positive, candidate energy nonnegative, and success rates and threshold in (0, 100]. Both runs share the same request count and functional boundary; the service cannot independently enforce comparability.

On success (HTTP 200), the response contains the method identifier/version, unverified status, declared inputs, computed metric values and caveat. The metric structure is defined in `src/lib/green-ai-metrics.ts`.

| Status | Meaning |
| --- | --- |
| 400 | Malformed JSON or wrong top-level JSON shape |
| 413 | Body exceeds 32 KiB |
| 415 | Content type other than JSON |
| 422 | Calculation inputs invalid |
| 404 | Unknown module or route |
| 405 | Wrong method |

The API does **not** include an `Access-Control-Allow-Origin: *` header. Public cross-origin integration should use an explicitly reviewed gateway, not wildcard CORS.

## GET /v1/methodology

Returns the current method version, `standardCompliant: false`, the installed module names and their advertised scope.

## GET /v1/examples/greengrid

Returns numerical results recomputed from one dated snapshot of GreenGrid AI's public repository. This is **not an execution of the project** and is flagged `modelled_scenario_not_verified`.

## Extension contract

Provide a module to `createAppHandler({staticDir,additionalModules:[module]})`. Module slug must be unique, lowercase letters/numbers/hyphens and begin with a letter. New modules should define their schema, scientific scope, missing-data behavior, versioning, licence evidence and independent tests. Reserve new route names and test them before implementation.
