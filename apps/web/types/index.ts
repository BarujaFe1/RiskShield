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

export type ScoreCaseId = "credit_default" | "churn_risk";

export type ScoreCase = {
  id: ScoreCaseId;
  name: string;
  short_label: string;
  description: string;
  intended_use: string;
};

export type EvaluateResponse = {
  case_id: ScoreCaseId;
  model_name: string;
  threshold: number;
  global_metrics: MetricBundle;
  threshold_curve: ThresholdPoint[];
  subgroups: SubgroupRow[];
  feature_importance: FeatureImportance[];
  risk_register: RiskItem[];
  readiness_checklist: string[];
  limitations: string[];
  recommendation: "approve" | "approve_with_conditions" | "reject" | "needs_more_evidence";
  human_review_required: boolean;
  disclaimer: string;
};

export type DemoSummary = {
  case_id: ScoreCaseId;
  name: string;
  short_label: string;
  description: string;
  rows: number;
  columns: string[];
  outcome_rate: number;
  subgroups?: Record<string, string[]>;
  segments: string[];
  regions: string[];
  score_min: number;
  score_max: number;
  score_col: string;
  outcome_col: string;
  path: string;
  intended_use: string;
  prohibited_use: string[];
  notice: string;
  human_review_required: boolean;
};

export type ModelCardResponse = {
  case_id: ScoreCaseId;
  title: string;
  owner: string;
  intended_use: string;
  prohibited_use: string[];
  training_data_summary: string;
  performance_summary: string;
  fairness_summary: string;
  limitations: string[];
  monitoring_plan: string[];
  human_review_required: boolean;
  markdown: string;
};

export type ApprovalResponse = {
  case_id: ScoreCaseId;
  decision: string;
  reviewer: string;
  conditions: string[];
  residual_risk_notes: string;
  audit_id: string;
  message: string;
  traffic_light: "green" | "amber" | "red";
  human_review_required: boolean;
};
