/**
 * Client-side demo engine for RiskShield Live Demo.
 * Keeps the board usable without a Python API (human-review lab only).
 */

import { recommend } from "./recommend";

export type ScoreCaseId = "credit_default" | "churn_risk";

export type MetricBundle = {
  auc_roc: number;
  accuracy: number;
  precision: number;
  recall: number;
  f1: number;
  brier: number;
  ece: number;
  positive_rate: number;
};

export type SubgroupRow = {
  group: string;
  n: number;
  positive_rate: number;
  recall: number;
  precision: number;
  f1: number;
  auc_roc: number;
  flag: "ok" | "watch" | "risk";
};

export type ThresholdPoint = {
  threshold: number;
  precision: number;
  recall: number;
  f1: number;
  positive_rate: number;
};

export type FeatureImportance = {
  feature: string;
  importance: number;
  direction: "increases_score" | "decreases_score" | "mixed";
};

export type RiskItem = {
  id: string;
  title: string;
  severity: "low" | "medium" | "high" | "critical";
  status: "open" | "mitigated" | "accepted";
  mitigation: string;
};

export type DemoRow = Record<string, number | string>;

type CaseConfig = {
  id: ScoreCaseId;
  name: string;
  short_label: string;
  description: string;
  score_col: string;
  outcome_col: string;
  subgroup_cols: string[];
  feature_cols: string[];
  intended_use: string;
  prohibited_use: string[];
  notice: string;
};

const CASES: Record<ScoreCaseId, CaseConfig> = {
  credit_default: {
    id: "credit_default",
    name: "Credit Default Score (synthetic)",
    short_label: "Credit default",
    description:
      "Synthetic applicant-level default score with segment and region subgroups for human model-risk review.",
    score_col: "model_score",
    outcome_col: "defaulted",
    subgroup_cols: ["segment", "region"],
    feature_cols: [
      "income",
      "debt_ratio",
      "credit_history_months",
      "num_late_payments",
      "utilization",
      "employment_years",
    ],
    intended_use:
      "Human review board exercise for a synthetic credit-default score. Supports threshold, subgroup and documentation discussion only.",
    prohibited_use: [
      "Automated approve/deny of real applicants",
      "Production lending or credit underwriting",
      "Treating demo metrics as regulatory evidence",
    ],
    notice:
      "Synthetic demo for portfolio review only. Human review is mandatory — never automate real credit decisions.",
  },
  churn_risk: {
    id: "churn_risk",
    name: "Customer Churn Risk Score (synthetic)",
    short_label: "Churn risk",
    description:
      "Synthetic subscription churn score with plan and channel subgroups for responsible score-system review.",
    score_col: "churn_score",
    outcome_col: "churned",
    subgroup_cols: ["plan", "channel"],
    feature_cols: [
      "tenure_months",
      "monthly_spend",
      "support_tickets",
      "login_days_30d",
      "nps_proxy",
      "discount_flag",
    ],
    intended_use:
      "Human review board exercise for a synthetic churn-risk score. Supports retention-ops discussion with explicit limitations.",
    prohibited_use: [
      "Automated retention actions that harm customers",
      "Punitive targeting without human oversight",
      "Claiming fairness certification from subgroup diagnostics alone",
    ],
    notice:
      "Synthetic demo for portfolio review only. Human review is mandatory — never automate real retention penalties.",
  },
};

function mulberry32(seed: number) {
  let t = seed >>> 0;
  return () => {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

function gauss(rand: () => number, mean = 0, sd = 1) {
  const u = 1 - rand();
  const v = 1 - rand();
  return mean + sd * Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

function clamp(v: number, lo: number, hi: number) {
  return Math.max(lo, Math.min(hi, v));
}

function sigmoid(x: number) {
  return 1 / (1 + Math.exp(-x));
}

export function listCases() {
  return Object.values(CASES).map((c) => ({
    id: c.id,
    name: c.name,
    short_label: c.short_label,
    description: c.description,
    intended_use: c.intended_use,
  }));
}

const ROW_CACHE: Partial<Record<ScoreCaseId, DemoRow[]>> = {};

export function generateRows(caseId: ScoreCaseId): DemoRow[] {
  const cached = ROW_CACHE[caseId];
  if (cached) return cached;

  const rows =
    caseId === "credit_default" ? buildCreditRows() : buildChurnRows();
  ROW_CACHE[caseId] = rows;
  return rows;
}

function buildCreditRows(): DemoRow[] {
  const rand = mulberry32(42);
  const segments = ["retail", "sme", "payroll"];
  const regions = ["north", "south", "east", "west"];
  const rows: DemoRow[] = [];
  for (let i = 0; i < 800; i++) {
    const segment = segments[i % 3];
    const region = regions[i % 4];
    const income = Math.max(1200, gauss(rand, 5200, 1800));
    const debt_ratio = clamp(gauss(rand, 0.34, 0.14), 0.05, 0.95);
    const history = Math.max(3, Math.round(gauss(rand, 48, 22)));
    const late = Math.max(0, Math.round(gauss(rand, 1.2, 1.6)));
    const util = clamp(gauss(rand, 0.42, 0.2), 0.02, 0.99);
    const emp = Math.max(0, gauss(rand, 5.5, 3.2));
    let latent =
      0.35 * debt_ratio +
      0.25 * util +
      0.08 * late -
      0.00003 * income -
      0.004 * history -
      0.015 * emp;
    if (segment === "retail") latent += 0.08;
    if (region === "east") latent += 0.05;
    const score = clamp(sigmoid((latent - 0.12) * 4.2 + gauss(rand, 0, 0.35)), 0.02, 0.98);
    const p = clamp(0.15 + 0.7 * score + gauss(rand, 0, 0.05), 0.02, 0.95);
    rows.push({
      applicant_id: `APP-${String(i).padStart(4, "0")}`,
      segment,
      region,
      income: Number(income.toFixed(2)),
      debt_ratio: Number(debt_ratio.toFixed(4)),
      credit_history_months: history,
      num_late_payments: late,
      utilization: Number(util.toFixed(4)),
      employment_years: Number(emp.toFixed(2)),
      model_score: Number(score.toFixed(6)),
      defaulted: rand() < p ? 1 : 0,
    });
  }
  return rows;
}

function buildChurnRows(): DemoRow[] {
  const rand = mulberry32(7);
  const plans = ["basic", "plus", "pro"];
  const channels = ["organic", "paid", "partner", "referral"];
  const rows: DemoRow[] = [];
  for (let i = 0; i < 700; i++) {
    const plan = plans[i % 3];
    const channel = channels[i % 4];
    const tenure = Math.max(1, Math.round(gauss(rand, 18, 10)));
    const spend = Math.max(9, gauss(rand, 49, 18));
    const tickets = Math.max(0, Math.round(gauss(rand, 1.4, 1.8)));
    const logins = clamp(Math.round(gauss(rand, 14, 7)), 0, 30);
    const nps = clamp(gauss(rand, 7.2, 2.0), 0, 10);
    const discount = rand() < 0.22 ? 1 : 0;
    let latent =
      0.045 * tickets -
      0.03 * logins -
      0.012 * tenure -
      0.08 * nps +
      0.01 * spend -
      0.15 * discount;
    if (plan === "basic") latent += 0.12;
    if (channel === "paid") latent += 0.07;
    const score = clamp(sigmoid(latent + gauss(rand, 0, 0.4)), 0.02, 0.98);
    const p = clamp(0.12 + 0.72 * score + gauss(rand, 0, 0.05), 0.02, 0.95);
    rows.push({
      customer_id: `CUS-${String(i).padStart(4, "0")}`,
      plan,
      channel,
      tenure_months: tenure,
      monthly_spend: Number(spend.toFixed(2)),
      support_tickets: tickets,
      login_days_30d: logins,
      nps_proxy: Number(nps.toFixed(2)),
      discount_flag: discount,
      churn_score: Number(score.toFixed(6)),
      churned: rand() < p ? 1 : 0,
    });
  }
  return rows;
}

function mean(xs: number[]) {
  return xs.reduce((a, b) => a + b, 0) / Math.max(xs.length, 1);
}

function aucRoc(y: number[], p: number[]) {
  const pairs = y.map((yi, i) => ({ y: yi, p: p[i] })).sort((a, b) => a.p - b.p);
  let rankSum = 0;
  let i = 0;
  while (i < pairs.length) {
    let j = i;
    while (j < pairs.length && pairs[j].p === pairs[i].p) j++;
    const avgRank = (i + 1 + j) / 2;
    for (let k = i; k < j; k++) if (pairs[k].y === 1) rankSum += avgRank;
    i = j;
  }
  const nPos = y.filter((v) => v === 1).length;
  const nNeg = y.length - nPos;
  if (!nPos || !nNeg) return 0.5;
  return (rankSum - (nPos * (nPos + 1)) / 2) / (nPos * nNeg);
}

function prf(y: number[], pred: number[]) {
  let tp = 0;
  let fp = 0;
  let fn = 0;
  let tn = 0;
  for (let i = 0; i < y.length; i++) {
    if (pred[i] === 1 && y[i] === 1) tp++;
    else if (pred[i] === 1 && y[i] === 0) fp++;
    else if (pred[i] === 0 && y[i] === 1) fn++;
    else tn++;
  }
  const precision = tp + fp ? tp / (tp + fp) : 0;
  const recall = tp + fn ? tp / (tp + fn) : 0;
  const f1 = precision + recall ? (2 * precision * recall) / (precision + recall) : 0;
  const accuracy = (tp + tn) / Math.max(y.length, 1);
  return { precision, recall, f1, accuracy, positive_rate: mean(pred) };
}

function ece(y: number[], p: number[], nBins = 10) {
  let out = 0;
  for (let b = 0; b < nBins; b++) {
    const lo = b / nBins;
    const hi = (b + 1) / nBins;
    const idx = p
      .map((v, i) => ({ v, i }))
      .filter(({ v }) => (b < nBins - 1 ? v >= lo && v < hi : v >= lo && v <= hi))
      .map(({ i }) => i);
    if (!idx.length) continue;
    const conf = mean(idx.map((i) => p[i]));
    const acc = mean(idx.map((i) => y[i]));
    out += (idx.length / p.length) * Math.abs(acc - conf);
  }
  return out;
}

function metrics(y: number[], p: number[], threshold: number): MetricBundle {
  const pred = p.map((v) => (v >= threshold ? 1 : 0));
  const base = prf(y, pred);
  const brier = mean(p.map((v, i) => (v - y[i]) ** 2));
  return {
    auc_roc: aucRoc(y, p),
    accuracy: base.accuracy,
    precision: base.precision,
    recall: base.recall,
    f1: base.f1,
    brier,
    ece: ece(y, p),
    positive_rate: base.positive_rate,
  };
}

function corr(xs: number[], ys: number[]) {
  const mx = mean(xs);
  const my = mean(ys);
  let num = 0;
  let dx = 0;
  let dy = 0;
  for (let i = 0; i < xs.length; i++) {
    const a = xs[i] - mx;
    const b = ys[i] - my;
    num += a * b;
    dx += a * a;
    dy += b * b;
  }
  const den = Math.sqrt(dx * dy);
  return den ? num / den : 0;
}

function flag(rowRecall: number, globalRecall: number, n: number) {
  if (n < 40) return "watch" as const;
  const gap = Math.abs(rowRecall - globalRecall);
  if (gap >= 0.15) return "risk" as const;
  if (gap >= 0.08) return "watch" as const;
  return "ok" as const;
}

export function loadDemoSummary(caseId: ScoreCaseId) {
  const cfg = CASES[caseId];
  const rows = generateRows(caseId);
  const y = rows.map((r) => Number(r[cfg.outcome_col]));
  const p = rows.map((r) => Number(r[cfg.score_col]));
  const subgroups: Record<string, string[]> = {};
  for (const col of cfg.subgroup_cols) {
    subgroups[col] = Array.from(new Set(rows.map((r) => String(r[col])))).sort();
  }
  return {
    case_id: cfg.id,
    name: cfg.name,
    short_label: cfg.short_label,
    description: cfg.description,
    rows: rows.length,
    columns: Object.keys(rows[0] ?? {}),
    outcome_rate: mean(y),
    subgroups,
    segments: subgroups[cfg.subgroup_cols[0]] ?? [],
    regions: subgroups[cfg.subgroup_cols[1]] ?? [],
    score_min: Math.min(...p),
    score_max: Math.max(...p),
    score_col: cfg.score_col,
    outcome_col: cfg.outcome_col,
    path: `client://synthetic/${cfg.id}`,
    intended_use: cfg.intended_use,
    prohibited_use: cfg.prohibited_use,
    notice: cfg.notice,
    human_review_required: true as const,
  };
}

export function evaluateLocal(caseId: ScoreCaseId, threshold = 0.5) {
  const cfg = CASES[caseId];
  const rows = generateRows(caseId);
  const y = rows.map((r) => Number(r[cfg.outcome_col]));
  const p = rows.map((r) => Number(r[cfg.score_col]));
  const global_metrics = metrics(y, p, threshold);

  const threshold_curve: ThresholdPoint[] = [];
  for (let t = 0.1; t <= 0.9001; t += 0.05) {
    const m = metrics(y, p, Number(t.toFixed(2)));
    threshold_curve.push({
      threshold: Number(t.toFixed(2)),
      precision: m.precision,
      recall: m.recall,
      f1: m.f1,
      positive_rate: m.positive_rate,
    });
  }

  const subgroups: SubgroupRow[] = [];
  for (const col of cfg.subgroup_cols) {
    const groups = Array.from(new Set(rows.map((r) => String(r[col]))));
    for (const g of groups) {
      const part = rows.filter((r) => String(r[col]) === g);
      const yy = part.map((r) => Number(r[cfg.outcome_col]));
      const pp = part.map((r) => Number(r[cfg.score_col]));
      const m = metrics(yy, pp, threshold);
      subgroups.push({
        group: `${col}=${g}`,
        n: part.length,
        positive_rate: m.positive_rate,
        recall: m.recall,
        precision: m.precision,
        f1: m.f1,
        auc_roc: m.auc_roc,
        flag: flag(m.recall, global_metrics.recall, part.length),
      });
    }
  }

  const feature_importance: FeatureImportance[] = cfg.feature_cols
    .map((f) => {
      const xs = rows.map((r) => Number(r[f]));
      const c = corr(xs, p);
      let direction: FeatureImportance["direction"] = "mixed";
      if (c > 0.05) direction = "increases_score";
      else if (c < -0.05) direction = "decreases_score";
      return { feature: f, importance: Number(Math.abs(c).toFixed(4)), direction };
    })
    .sort((a, b) => b.importance - a.importance);

  const risk_flags = subgroups.filter((s) => s.flag === "risk");
  const risk_register: RiskItem[] = [
    {
      id: "RSK-001",
      title: "Average AUC may hide subgroup recall gaps",
      severity: risk_flags.length ? "high" : "medium",
      status: risk_flags.length ? "open" : "mitigated",
      mitigation: "Require subgroup grid sign-off before any pilot discussion.",
    },
    {
      id: "RSK-002",
      title: "Threshold choice changes volume and false negatives",
      severity: "high",
      status: "open",
      mitigation: "Document operating point with business owner — human decision only.",
    },
    {
      id: "RSK-003",
      title: "Synthetic demo is not a production risk model",
      severity: "critical",
      status: "accepted",
      mitigation: "Portfolio demonstration only; never automate real credit/churn actions.",
    },
    {
      id: "RSK-004",
      title: "Feature importance is correlational, not causal",
      severity: "medium",
      status: "mitigated",
      mitigation: "Label explanations as diagnostic; optional SHAP in later phase.",
    },
    {
      id: "RSK-005",
      title: "Human review is mandatory for any go/no-go",
      severity: "critical",
      status: "accepted",
      mitigation: "Board decision required; no automated production gate from this lab.",
    },
  ];

  const recommendation = recommend({
    aucRoc: global_metrics.auc_roc,
    ece: global_metrics.ece,
    riskFlagCount: risk_flags.length,
  });

  return {
    case_id: cfg.id,
    model_name: `demo-${cfg.id}-v0`,
    threshold,
    global_metrics,
    threshold_curve,
    subgroups,
    feature_importance,
    risk_register,
    readiness_checklist: [
      "Intended use and prohibited use documented",
      "Threshold operating point reviewed with human owner",
      "Subgroup performance grid reviewed",
      "Limitations memo attached to model card",
      "Residual risk accepted or mitigated by a human reviewer",
      "No automated credit/risk action enabled from this board",
    ],
    limitations: [
      "Demo datasets are synthetic and simplified — not production portfolios.",
      "Fairness is diagnostic only: flags are exploratory signals, not legal certification or bias verdicts.",
      "Explainability is correlational (absolute correlation with the score) — not SHAP, not causal attribution.",
      "Engine suggestions are lab heuristics (AUC floor / ECE watch / subgroup risk flags), not compliance gates.",
      "This lab never automates real credit, lending or risk decisions about people.",
      "Human review is mandatory before any pilot discussion; residual risk needs a named owner.",
      "Exporting the risk register produces a lab artifact — not a production control-plane record.",
    ],
    recommendation,
    human_review_required: true as const,
    disclaimer:
      "RiskShield is a human review board for responsible analytics. It does not authorize automated credit, lending or risk decisions about real people.",
  };
}

export function buildModelCardLocal(caseId: ScoreCaseId) {
  const cfg = CASES[caseId];
  const ev = evaluateLocal(caseId, 0.5);
  const m = ev.global_metrics;
  const markdown = `# Model Card — ${ev.model_name}

## Overview
- **Case:** ${cfg.name}
- **Owner:** Portfolio Analytics / Risk Review
- **Task:** Synthetic score review for a human board
- **Threshold:** ${ev.threshold}
- **Human review required:** YES

## Intended use
${cfg.intended_use}

## Prohibited use
${cfg.prohibited_use.map((x) => `- ${x}`).join("\n")}

## Performance (threshold=${ev.threshold})
| Metric | Value |
|---|---|
| AUC-ROC | ${m.auc_roc.toFixed(3)} |
| Precision | ${m.precision.toFixed(3)} |
| Recall | ${m.recall.toFixed(3)} |
| F1 | ${m.f1.toFixed(3)} |
| Brier | ${m.brier.toFixed(3)} |
| ECE | ${m.ece.toFixed(3)} |

## Fairness / subgroups
Subgroup grid reviewed with traffic-light flags. Gaps are diagnostic signals requiring human investigation.

## Limitations
${ev.limitations.map((x) => `- ${x}`).join("\n")}
`;
  return {
    case_id: cfg.id,
    title: `Model Card — ${ev.model_name}`,
    owner: "Felipe Alirio Baruja / Portfolio Risk Review",
    intended_use: cfg.intended_use,
    prohibited_use: cfg.prohibited_use,
    training_data_summary: `Synthetic table for \`${cfg.id}\` with score, outcome and subgroup columns.`,
    performance_summary: `AUC ${m.auc_roc.toFixed(3)}, F1 ${m.f1.toFixed(3)}, ECE ${m.ece.toFixed(3)} at threshold ${ev.threshold}.`,
    fairness_summary:
      "Subgroup recall/precision gaps flagged as ok/watch/risk for board discussion.",
    limitations: ev.limitations,
    monitoring_plan: [
      "Distribution drift checks (phase 2)",
      "Subgroup refresh on new cohorts",
      "Risk register reopen on regressions",
      "Human review remains mandatory",
    ],
    human_review_required: true as const,
    markdown,
  };
}

export function submitApprovalLocal(input: {
  case_id: ScoreCaseId;
  decision: "approve" | "approve_with_conditions" | "reject" | "needs_more_evidence";
  reviewer?: string;
  conditions?: string[];
  residual_risk_notes?: string;
}) {
  const light =
    input.decision === "approve"
      ? "green"
      : input.decision === "reject"
        ? "red"
        : "amber";
  const audit = `RSB-${Math.random().toString(16).slice(2, 12).toUpperCase()}`;
  return {
    case_id: input.case_id,
    decision: input.decision,
    reviewer: input.reviewer ?? "portfolio-reviewer",
    conditions: input.conditions ?? [],
    residual_risk_notes: input.residual_risk_notes ?? "",
    audit_id: audit,
    message:
      "Human board decision recorded in the local review audit trail. This is a portfolio simulation — not a production control plane and never an automated credit/risk action.",
    traffic_light: light as "green" | "amber" | "red",
    human_review_required: true as const,
  };
}
