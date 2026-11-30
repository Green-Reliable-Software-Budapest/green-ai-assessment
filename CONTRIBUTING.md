# Contributing

Thank you for helping make Green AI assessments more reproducible.

## Ground rules

1. Create a focused issue or describe the problem and expected behavior in a pull request.
2. **Write a failing test first.** Include a known numerical result, invalid-data case, missing-data case or API-contract check as relevant.
3. Implement the minimum change; avoid unmeasured complexity and unnecessary dependencies.
4. Run `npm test`, `npm run typecheck`, `npm run build` and `docker build .`.
5. Describe the affected functional unit, mathematical assumptions, evidence source, limitations and any risk of overstated claims.
6. Add a `Signed-off-by: Name <email>` line to each commit (DCO). Contributors retain copyright but license their code contributions under Apache-2.0.

**Never** commit credentials, private company/pilot data, model weights, scraping outputs, licence-restricted datasets or copyrighted material without documented authorisation.

For a proposed method (water, labour, supply chain, rebound or financial value), begin with a documented protocol and testable input/output contract. Mark missing data clearly; do not generate an overall green score in the absence of independent validation.

Security reports: see [SECURITY.md](SECURITY.md).
