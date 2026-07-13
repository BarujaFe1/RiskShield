from fastapi import APIRouter

router = APIRouter(tags=["methodology"])


@router.get("/methodology")
async def methodology():
    return {
        "product": "RiskShield Model Board",
        "focus": [
            "classification metrics beyond average accuracy",
            "threshold exploration and operating-point trade-offs",
            "subgroup performance and fairness signals",
            "feature importance / optional SHAP-style explanations",
            "model card, risk register and approval workflow",
        ],
        "metrics": {
            "auc_roc": "Ranking quality across score thresholds",
            "precision": "Positive predictive value at chosen threshold",
            "recall": "True positive rate at chosen threshold",
            "f1": "Harmonic mean of precision and recall",
            "brier": "Calibration-oriented probability error (lower is better)",
            "ece": "Expected Calibration Error across score bins",
        },
        "fairness_notes": [
            "Subgroup gaps are diagnostic signals, not automatic bias verdicts.",
            "Fairness here is not certification, audit evidence or a legal finding.",
            "Always document intended use, prohibited use and residual risk.",
            "Do not approve a model solely because the global AUC looks strong.",
        ],
        "explainability_notes": [
            "MVP importance = absolute correlation with the score.",
            "Correlation is not causation and is not a substitute for SHAP or domain review.",
        ],
        "limitations": [
            "MVP uses synthetic score cases; not production portfolios.",
            "SHAP / formal fairness metrics are roadmap — not claimed in this lab.",
            "This product is a human review board lab, not a full MLOps or GRC platform.",
            "Engine recommendations never replace a human board decision.",
        ],
        "disclaimer": (
            "RiskShield supports responsible model review. It does not replace "
            "legal, compliance or domain-expert sign-off, and never automates "
            "real credit or risk decisions."
        ),
    }
