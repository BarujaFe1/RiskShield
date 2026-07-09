from typing import Literal

from pydantic import BaseModel, Field


class EvaluateRequest(BaseModel):
    case_id: Literal["credit_default", "churn_risk"] = "credit_default"
    threshold: float = Field(0.5, ge=0.05, le=0.95)
    subgroup: str | None = Field(
        default=None,
        description="Optional subgroup column filter key, e.g. segment=retail",
    )


class MetricBundle(BaseModel):
    auc_roc: float
    accuracy: float
    precision: float
    recall: float
    f1: float
    brier: float
    ece: float
    positive_rate: float


class SubgroupRow(BaseModel):
    group: str
    n: int
    positive_rate: float
    recall: float
    precision: float
    f1: float
    auc_roc: float
    flag: Literal["ok", "watch", "risk"]


class ThresholdPoint(BaseModel):
    threshold: float
    precision: float
    recall: float
    f1: float
    positive_rate: float


class FeatureImportance(BaseModel):
    feature: str
    importance: float
    direction: Literal["increases_score", "decreases_score", "mixed"]


class RiskItem(BaseModel):
    id: str
    title: str
    severity: Literal["low", "medium", "high", "critical"]
    status: Literal["open", "mitigated", "accepted"]
    mitigation: str


class EvaluateResponse(BaseModel):
    case_id: str
    model_name: str
    threshold: float
    global_metrics: MetricBundle
    threshold_curve: list[ThresholdPoint]
    subgroups: list[SubgroupRow]
    feature_importance: list[FeatureImportance]
    risk_register: list[RiskItem]
    readiness_checklist: list[str]
    limitations: list[str]
    recommendation: Literal[
        "approve", "approve_with_conditions", "reject", "needs_more_evidence"
    ]
    human_review_required: bool = True
    disclaimer: str


class ModelCardResponse(BaseModel):
    case_id: str
    title: str
    owner: str
    intended_use: str
    prohibited_use: list[str]
    training_data_summary: str
    performance_summary: str
    fairness_summary: str
    limitations: list[str]
    monitoring_plan: list[str]
    human_review_required: bool = True
    markdown: str


class ApprovalRequest(BaseModel):
    case_id: Literal["credit_default", "churn_risk"] = "credit_default"
    decision: Literal[
        "approve", "approve_with_conditions", "reject", "needs_more_evidence"
    ]
    reviewer: str = "portfolio-reviewer"
    conditions: list[str] = Field(default_factory=list)
    residual_risk_notes: str = ""


class ApprovalResponse(BaseModel):
    case_id: str
    decision: str
    reviewer: str
    conditions: list[str]
    residual_risk_notes: str
    audit_id: str
    message: str
    traffic_light: Literal["green", "amber", "red"]
    human_review_required: bool = True
