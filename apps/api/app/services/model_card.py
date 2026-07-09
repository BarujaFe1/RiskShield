from app.models.schemas import ModelCardResponse
from app.services.demo_data import resolve_case
from app.services.evaluation import evaluate_model


def build_model_card(case_id: str | None = None) -> ModelCardResponse:
    case = resolve_case(case_id)
    ev = evaluate_model(threshold=0.5, case_id=case["id"])
    m = ev.global_metrics
    markdown = f"""# Model Card — {ev.model_name}

## Overview
- **Case:** {case["name"]}
- **Owner:** Portfolio Analytics / Risk Review
- **Task:** Synthetic score review for a human board
- **Threshold:** {ev.threshold}
- **Human review required:** YES

## Intended use
{case["intended_use"]}

## Prohibited use
{chr(10).join(f"- {item}" for item in case["prohibited_use"])}

## Performance (threshold={ev.threshold})
| Metric | Value |
|---|---|
| AUC-ROC | {m.auc_roc:.3f} |
| Precision | {m.precision:.3f} |
| Recall | {m.recall:.3f} |
| F1 | {m.f1:.3f} |
| Brier | {m.brier:.3f} |
| ECE | {m.ece:.3f} |

## Fairness / subgroups
Subgroup grid reviewed with traffic-light flags. Gaps are diagnostic signals requiring human investigation.

## Limitations
{chr(10).join(f"- {item}" for item in ev.limitations)}

## Monitoring plan
- Track score distribution drift (phase 2)
- Re-run subgroup grid on refresh cohorts
- Re-open risk register on metric regression
- Keep human approval as the only production gate
"""
    return ModelCardResponse(
        case_id=case["id"],
        title=f"Model Card — {ev.model_name}",
        owner="Felipe Alirio Baruja / Portfolio Risk Review",
        intended_use=case["intended_use"],
        prohibited_use=case["prohibited_use"],
        training_data_summary=(
            f"Synthetic table for `{case['id']}` with score, outcome and subgroup columns."
        ),
        performance_summary=(
            f"AUC {m.auc_roc:.3f}, F1 {m.f1:.3f}, ECE {m.ece:.3f} at threshold {ev.threshold}."
        ),
        fairness_summary=(
            "Subgroup recall/precision gaps flagged as ok/watch/risk for board discussion."
        ),
        limitations=ev.limitations,
        monitoring_plan=[
            "Distribution drift checks (phase 2)",
            "Subgroup refresh on new cohorts",
            "Risk register reopen on regressions",
            "Human review remains mandatory",
        ],
        human_review_required=True,
        markdown=markdown,
    )
