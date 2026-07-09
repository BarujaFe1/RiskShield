from __future__ import annotations

import numpy as np
import pandas as pd
from sklearn.metrics import (
    accuracy_score,
    average_precision_score,
    brier_score_loss,
    f1_score,
    precision_score,
    recall_score,
    roc_auc_score,
)

from app.models.schemas import (
    EvaluateResponse,
    FeatureImportance,
    MetricBundle,
    RiskItem,
    SubgroupRow,
    ThresholdPoint,
)
from app.services.demo_data import load_demo_frame


def _ece(y_true: np.ndarray, y_prob: np.ndarray, n_bins: int = 10) -> float:
    bins = np.linspace(0.0, 1.0, n_bins + 1)
    ece = 0.0
    for i in range(n_bins):
        mask = (y_prob >= bins[i]) & (y_prob < bins[i + 1] if i < n_bins - 1 else y_prob <= bins[i + 1])
        if not np.any(mask):
            continue
        conf = float(y_prob[mask].mean())
        acc = float(y_true[mask].mean())
        ece += (mask.mean()) * abs(acc - conf)
    return float(ece)


def _metrics(y_true: np.ndarray, y_prob: np.ndarray, threshold: float) -> MetricBundle:
    y_pred = (y_prob >= threshold).astype(int)
    return MetricBundle(
        auc_roc=float(roc_auc_score(y_true, y_prob)),
        accuracy=float(accuracy_score(y_true, y_pred)),
        precision=float(precision_score(y_true, y_pred, zero_division=0)),
        recall=float(recall_score(y_true, y_pred, zero_division=0)),
        f1=float(f1_score(y_true, y_pred, zero_division=0)),
        brier=float(brier_score_loss(y_true, y_prob)),
        ece=_ece(y_true, y_prob),
        positive_rate=float(y_pred.mean()),
    )


def _threshold_curve(y_true: np.ndarray, y_prob: np.ndarray) -> list[ThresholdPoint]:
    points: list[ThresholdPoint] = []
    for t in np.linspace(0.1, 0.9, 17):
        y_pred = (y_prob >= t).astype(int)
        points.append(
            ThresholdPoint(
                threshold=round(float(t), 2),
                precision=float(precision_score(y_true, y_pred, zero_division=0)),
                recall=float(recall_score(y_true, y_pred, zero_division=0)),
                f1=float(f1_score(y_true, y_pred, zero_division=0)),
                positive_rate=float(y_pred.mean()),
            )
        )
    return points


def _flag(row_recall: float, global_recall: float, n: int) -> str:
    if n < 40:
        return "watch"
    gap = abs(row_recall - global_recall)
    if gap >= 0.15:
        return "risk"
    if gap >= 0.08:
        return "watch"
    return "ok"


def _subgroups(df: pd.DataFrame, threshold: float, global_recall: float) -> list[SubgroupRow]:
    rows: list[SubgroupRow] = []
    for col in ("segment", "region"):
        for group, part in df.groupby(col):
            y = part["defaulted"].to_numpy()
            p = part["model_score"].to_numpy()
            if len(np.unique(y)) < 2:
                auc = 0.5
            else:
                auc = float(roc_auc_score(y, p))
            y_pred = (p >= threshold).astype(int)
            recall = float(recall_score(y, y_pred, zero_division=0))
            rows.append(
                SubgroupRow(
                    group=f"{col}={group}",
                    n=int(len(part)),
                    positive_rate=float(y_pred.mean()),
                    recall=recall,
                    precision=float(precision_score(y, y_pred, zero_division=0)),
                    f1=float(f1_score(y, y_pred, zero_division=0)),
                    auc_roc=auc,
                    flag=_flag(recall, global_recall, int(len(part))),
                )
            )
    return rows


def _feature_importance(df: pd.DataFrame) -> list[FeatureImportance]:
    # Simple absolute correlation proxy — transparent for MVP explainability panel.
    feats = [
        "income",
        "debt_ratio",
        "credit_history_months",
        "num_late_payments",
        "utilization",
        "employment_years",
    ]
    out: list[FeatureImportance] = []
    for f in feats:
        corr = float(df[f].corr(df["model_score"]))
        direction = "mixed"
        if corr > 0.05:
            direction = "increases_score"
        elif corr < -0.05:
            direction = "decreases_score"
        out.append(
            FeatureImportance(
                feature=f,
                importance=round(abs(corr), 4),
                direction=direction,  # type: ignore[arg-type]
            )
        )
    out.sort(key=lambda x: x.importance, reverse=True)
    return out


def evaluate_model(threshold: float = 0.5, subgroup: str | None = None) -> EvaluateResponse:
    df = load_demo_frame()
    if subgroup and "=" in subgroup:
        col, val = subgroup.split("=", 1)
        if col in df.columns:
            df = df[df[col].astype(str) == val].copy()

    y_true = df["defaulted"].to_numpy()
    y_prob = df["model_score"].to_numpy()
    global_metrics = _metrics(y_true, y_prob, threshold)
    subgroups = _subgroups(load_demo_frame(), threshold, global_metrics.recall)
    risk_flags = [s for s in subgroups if s.flag == "risk"]

    risk_register = [
        RiskItem(
            id="RSK-001",
            title="Average AUC may hide subgroup recall gaps",
            severity="high" if risk_flags else "medium",
            status="open" if risk_flags else "mitigated",
            mitigation="Require subgroup grid sign-off before production approval.",
        ),
        RiskItem(
            id="RSK-002",
            title="Threshold choice changes approval volume and false negatives",
            severity="high",
            status="open",
            mitigation="Document operating point with precision/recall trade-off and business owner.",
        ),
        RiskItem(
            id="RSK-003",
            title="Synthetic demo is not a production credit model",
            severity="critical",
            status="accepted",
            mitigation="Use only for portfolio demonstration; never for real lending decisions.",
        ),
        RiskItem(
            id="RSK-004",
            title="Feature importance is correlational, not causal",
            severity="medium",
            status="mitigated",
            mitigation="Label explanations as diagnostic; optional SHAP in later phase.",
        ),
    ]

    if risk_flags or global_metrics.ece > 0.08:
        recommendation = "approve_with_conditions"
    elif global_metrics.auc_roc < 0.65:
        recommendation = "reject"
    else:
        recommendation = "approve_with_conditions"

    # Keep portfolio-safe default: never auto-greenlight without conditions.
    if recommendation == "approve":
        recommendation = "approve_with_conditions"

    _ = average_precision_score(y_true, y_prob)  # computed for future PR curve extension

    return EvaluateResponse(
        model_name="demo-credit-score-v0",
        threshold=threshold,
        global_metrics=global_metrics,
        threshold_curve=_threshold_curve(y_true, y_prob),
        subgroups=subgroups,
        feature_importance=_feature_importance(load_demo_frame()),
        risk_register=risk_register,
        readiness_checklist=[
            "Intended use and prohibited use documented",
            "Threshold operating point reviewed with business owner",
            "Subgroup performance grid reviewed",
            "Limitations memo attached to model card",
            "Residual risk accepted or mitigated",
            "Kill-switch / rollback owner named (phase 2)",
        ],
        limitations=[
            "Demo dataset is synthetic and simplified.",
            "Fairness signals are exploratory diagnostics, not legal determinations.",
            "Explainability uses transparent correlation importance in MVP.",
            "No production scoring API or live monitoring in this phase.",
        ],
        recommendation=recommendation,  # type: ignore[arg-type]
        disclaimer=(
            "RiskShield is a model review board for responsible analytics. "
            "It does not authorize automated decisions about real people."
        ),
    )
