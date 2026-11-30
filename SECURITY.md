# Security policy

## Supported version

Only the latest released `main` branch is actively maintained while the project is in early development.

## Vulnerability reporting

Please **do not** open a public issue with an exploit, secret or private data. Email **hello@dataimmigrant.com** with subject `Green AI Assessment — Security Report` and include affected version, reproduction steps and impact without sending real credentials or sensitive production exports.

The maintainers will acknowledge a report as capacity permits, investigate, and coordinate a fix and disclosure. No formal paid bug bounty or response-time SLA is offered.

## Threat boundaries

Current code does not execute submitted models, import arbitrary repositories, parse uploaded files, persist assessments, authenticate users, or process payments. API inputs are untrusted; reports downloaded locally may contain user-entered evidence references. A reverse proxy and additional infrastructure protections are needed before broad Internet exposure.
