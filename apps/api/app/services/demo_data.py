from __future__ import annotations

from pathlib import Path

import pandas as pd

ROOT = Path(__file__).resolve().parents[4]
SEED_DIR = ROOT / "data" / "seed"

SCORE_CASES: dict[str, dict] = {
    "credit_default": {
        "id": "credit_default",
        "name": "Credit Default Score (synthetic)",
        "short_label": "Credit default",
        "description": (
            "Synthetic applicant-level default score with segment and region "
            "subgroups for human model-risk review."
        ),
        "filename": "credit_score_review_demo.csv",
        "score_col": "model_score",
        "outcome_col": "defaulted",
        "subgroup_cols": ["segment", "region"],
        "feature_cols": [
            "income",
            "debt_ratio",
            "credit_history_months",
            "num_late_payments",
            "utilization",
            "employment_years",
        ],
        "intended_use": (
            "Human review board exercise for a synthetic credit-default score. "
            "Supports threshold, subgroup and documentation discussion only."
        ),
        "prohibited_use": [
            "Automated approve/deny of real applicants",
            "Production lending or credit underwriting",
            "Treating demo metrics as regulatory evidence",
        ],
        "notice": (
            "Synthetic demo for portfolio review only. "
            "Human review is mandatory — never automate real credit decisions."
        ),
    },
    "churn_risk": {
        "id": "churn_risk",
        "name": "Customer Churn Risk Score (synthetic)",
        "short_label": "Churn risk",
        "description": (
            "Synthetic subscription churn score with plan and channel subgroups "
            "for responsible score-system review."
        ),
        "filename": "churn_score_review_demo.csv",
        "score_col": "churn_score",
        "outcome_col": "churned",
        "subgroup_cols": ["plan", "channel"],
        "feature_cols": [
            "tenure_months",
            "monthly_spend",
            "support_tickets",
            "login_days_30d",
            "nps_proxy",
            "discount_flag",
        ],
        "intended_use": (
            "Human review board exercise for a synthetic churn-risk score. "
            "Supports retention-ops discussion with explicit limitations."
        ),
        "prohibited_use": [
            "Automated retention actions that harm customers",
            "Punitive targeting without human oversight",
            "Claiming fairness certification from subgroup diagnostics alone",
        ],
        "notice": (
            "Synthetic demo for portfolio review only. "
            "Human review is mandatory — never automate real retention penalties."
        ),
    },
}


def list_cases() -> list[dict]:
    return [
        {
            "id": c["id"],
            "name": c["name"],
            "short_label": c["short_label"],
            "description": c["description"],
            "intended_use": c["intended_use"],
        }
        for c in SCORE_CASES.values()
    ]


def resolve_case(case_id: str | None) -> dict:
    key = case_id or "credit_default"
    if key not in SCORE_CASES:
        raise KeyError(f"Unknown score case: {key}")
    return SCORE_CASES[key]


def seed_path(case: dict) -> Path:
    return SEED_DIR / case["filename"]


def load_demo_frame(case_id: str | None = None) -> tuple[pd.DataFrame, dict]:
    case = resolve_case(case_id)
    path = seed_path(case)
    if not path.exists():
        raise FileNotFoundError(
            f"Demo seed missing at {path}. Run scripts/generate_assets_and_seed.py"
        )
    return pd.read_csv(path), case


def load_demo_summary(case_id: str | None = None) -> dict:
    df, case = load_demo_frame(case_id)
    score_col = case["score_col"]
    outcome_col = case["outcome_col"]
    subgroups = {}
    for col in case["subgroup_cols"]:
        subgroups[col] = sorted(df[col].astype(str).unique().tolist())

    return {
        "case_id": case["id"],
        "name": case["name"],
        "short_label": case["short_label"],
        "description": case["description"],
        "rows": int(len(df)),
        "columns": list(df.columns),
        "outcome_rate": float(df[outcome_col].mean()),
        "subgroups": subgroups,
        "segments": subgroups.get(case["subgroup_cols"][0], []),
        "regions": subgroups.get(case["subgroup_cols"][1], [])
        if len(case["subgroup_cols"]) > 1
        else [],
        "score_min": float(df[score_col].min()),
        "score_max": float(df[score_col].max()),
        "score_col": score_col,
        "outcome_col": outcome_col,
        "path": str(seed_path(case).relative_to(ROOT)).replace("\\", "/"),
        "intended_use": case["intended_use"],
        "prohibited_use": case["prohibited_use"],
        "notice": case["notice"],
        "human_review_required": True,
    }
