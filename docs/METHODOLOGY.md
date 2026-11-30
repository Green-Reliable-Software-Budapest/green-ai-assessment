# Current operational assessment method

**Release:** operational comparison method v0.2.0 inside application v0.1.0.
**Status:** in development; independent scientific validation pending.

## Functional unit and arithmetic

For each model/run, successful tasks `R = requests × success_percent / 100`. Energy intensity is `E × 1000 / R` kWh per 1,000 successful tasks. When a supplied grid factor `I` exists, operational carbon is `E × I × 1000 / R` gCO₂e per 1,000 successful tasks. The percentage change compares candidate and baseline **energy per successful task**; the same declared factor cancels.

An operational improvement is quality-qualified only if both success percentages meet a declared minimum. The tool does not verify metering, equivalence, success definitions or threshold suitability. A null factor yields null carbon, not zero.

## Applicability limits

- Requires a genuine binary successful-task rate or a prespecified task-success tolerance per run.
- R² is not accuracy percentage; MAE is error in the original target unit. Neither can be entered into the success field without a task-specific transformation and threshold.
- Inference energy can be measured or estimated; the evidence record must distinguish those cases, including hardware, idle use, CPU/GPU and software boundary.
- A sourced grid factor must match time, location and electricity accounting boundary.
- Training, embodied hardware, end-of-life, water, labour/supply chain, rebound, avoided grid emissions and financial value are not computed.
- Not a complete [SCI for AI](https://greensoftware.foundation/standards/sci-ai/) implementation or certification.

## GreenGrid AI example

The [MIT-licensed GreenGrid AI HACK4EARTH 2025 repository](https://github.com/Mohammed-Mehedi-Masum/GreenGrid-AI-HACK4EARTH-2025) was reviewed at commit `e94e8467d0e51c87b8198bea7d4663692b093153`. Its source reports an **assumed** 15 W, inference times of 100 ms and 5 ms, 43.8 billion annual predictions and grid factor of 0.4 kgCO₂/kWh. Arithmetic reproduces 18,250 versus 912.5 kWh and a conditional 95% difference.

This does not establish real measured emissions or its much larger claimed grid-level avoided emissions. The repository has conflicting entries between FOOTPRINT.md, impact_math.csv and model-performance files; the lower-energy candidate also reports a higher MAE. These are review flags, not grounds for claiming misconduct. The original source and data are not republished here.

## Evidence classes

| Class | Meaning |
| --- | --- |
| Published method available | A documented external method exists; licence and applicability still need review |
| Reported estimate | Project-supplied values and assumptions; not directly metered |
| Measured | Instrumented workload within a recorded system boundary |
| Reproduced | Independent run under a documented environment matches expected results |
| Scientifically validated | Method, uncertainty and conclusions have been reviewed by qualified independent specialists |

Passing unit/API tests proves the software agrees with deterministic cases; it does not itself constitute measurement or scientific validation.
