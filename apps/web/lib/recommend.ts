/** Shared lab recommendation policy (mirrors apps/api recommendation.py). */

export type Recommendation =
  | "approve"
  | "approve_with_conditions"
  | "reject"
  | "needs_more_evidence";

export function recommend(opts: {
  aucRoc: number;
  ece: number;
  riskFlagCount: number;
  aucFloor?: number;
  eceWatch?: number;
}): Exclude<Recommendation, "approve"> {
  const aucFloor = opts.aucFloor ?? 0.65;
  const eceWatch = opts.eceWatch ?? 0.08;
  if (opts.aucRoc < aucFloor) return "reject";
  if (opts.riskFlagCount > 0 || opts.ece > eceWatch) return "needs_more_evidence";
  return "approve_with_conditions";
}
