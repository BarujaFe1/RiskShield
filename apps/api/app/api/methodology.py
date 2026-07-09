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
            "Always document intended use, prohibited use and residual risk.",
            "Do not approve a model solely because the global AUC looks strong.",
        ],
        "limitations": [
            "MVP uses a synthetic credit-like demo; real deployments need domain review.",
            "SHAP is optional and not required for the core approval board.",
            "This product is a review board, not a full MLOps platform.",
        ],
        "disclaimer": (
            "RiskShield supports responsible model review. It does not replace "
            "legal, compliance or domain-expert sign-off."
        ),
    }
