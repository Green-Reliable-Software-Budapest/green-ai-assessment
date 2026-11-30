/**
 * GRS BUD Green AI operational comparison, v0.2.0.
 * An operational estimate, not an SCI for AI score, LCA or certification.
 */
export const GREEN_AI_METHOD = "grs-bud-operational-comparison";
export const GREEN_AI_METHOD_VERSION = "0.2.0";

export type OperationalInputs = {
  baselineKwh: number;
  candidateKwh: number;
  workloadCount: number;
  baselineSuccessPct: number;
  candidateSuccessPct: number;
  minimumSuccessPct: number;
  /** Null means unknown; never interpret missing carbon data as zero. */
  gridIntensityGPerKwh: number | null;
};

export type OperationalMetrics = {
  baselineSuccessfulTasks: number;
  candidateSuccessfulTasks: number;
  baselineKwhPerThousand: number;
  candidateKwhPerThousand: number;
  baselineGco2ePerThousand: number | null;
  candidateGco2ePerThousand: number | null;
  /** Positive is a regression, negative is an improvement. */
  operationalChangePct: number;
  qualityGatePassed: boolean;
  qualifiedReduction: boolean;
};

export type CalculationOutcome =
  | { ok: true; metrics: OperationalMetrics }
  | { ok: false; errors: string[] };

export function calculateOperationalComparison(input: OperationalInputs): CalculationOutcome {
  const errors: string[] = [];
  const { baselineKwh, candidateKwh, workloadCount, baselineSuccessPct, candidateSuccessPct, minimumSuccessPct, gridIntensityGPerKwh } = input;

  if (!Number.isFinite(baselineKwh) || baselineKwh <= 0) errors.push("Baseline energy must be greater than zero.");
  if (!Number.isFinite(candidateKwh) || candidateKwh < 0) errors.push("Candidate energy must be zero or greater.");
  if (!Number.isFinite(workloadCount) || !Number.isInteger(workloadCount) || workloadCount <= 0) errors.push("Request count must be a positive whole number.");
  if (!Number.isFinite(baselineSuccessPct) || baselineSuccessPct <= 0 || baselineSuccessPct > 100) errors.push("Baseline success must be greater than zero and no more than 100%.");
  if (!Number.isFinite(candidateSuccessPct) || candidateSuccessPct <= 0 || candidateSuccessPct > 100) errors.push("Candidate success must be greater than zero and no more than 100%.");
  if (!Number.isFinite(minimumSuccessPct) || minimumSuccessPct <= 0 || minimumSuccessPct > 100) errors.push("Minimum acceptable success must be greater than zero and no more than 100%.");
  if (gridIntensityGPerKwh !== null && (!Number.isFinite(gridIntensityGPerKwh) || gridIntensityGPerKwh < 0)) errors.push("Grid intensity must be nonnegative when supplied.");
  if (errors.length) return { ok: false, errors };

  const baselineSuccessfulTasks = workloadCount * baselineSuccessPct / 100;
  const candidateSuccessfulTasks = workloadCount * candidateSuccessPct / 100;
  const baselineKwhPerThousand = baselineKwh * 1000 / baselineSuccessfulTasks;
  const candidateKwhPerThousand = candidateKwh * 1000 / candidateSuccessfulTasks;
  const operationalChangePct = (candidateKwhPerThousand / baselineKwhPerThousand - 1) * 100;
  const qualityGatePassed = baselineSuccessPct >= minimumSuccessPct && candidateSuccessPct >= minimumSuccessPct;
  return {
    ok: true,
    metrics: {
      baselineSuccessfulTasks,
      candidateSuccessfulTasks,
      baselineKwhPerThousand,
      candidateKwhPerThousand,
      baselineGco2ePerThousand: gridIntensityGPerKwh === null ? null : baselineKwhPerThousand * gridIntensityGPerKwh,
      candidateGco2ePerThousand: gridIntensityGPerKwh === null ? null : candidateKwhPerThousand * gridIntensityGPerKwh,
      operationalChangePct,
      qualityGatePassed,
      qualifiedReduction: qualityGatePassed && operationalChangePct < 0,
    },
  };
}

export function parseNumberField(value: string): number {
  return value.trim() === "" ? Number.NaN : Number(value);
}
