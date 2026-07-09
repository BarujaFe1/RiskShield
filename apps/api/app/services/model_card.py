from app.models.schemas import ModelCardResponse
from app.services.evaluation import evaluate_model


def build_model_card() -> ModelCardResponse:
    ev = evaluate_model(threshold=0.5)
    m = ev.global_metrics
    markdown = f"""# Model Card — {ev.model_name}

## Overview
- **Owner:** Portfolio Analytics / Risk Review
- **Task:** Binary default risk score review (synthetic demo)
- **Threshold:** {ev.threshold}

## Intended use
Support a human review board evaluating whether a score system is ready for a controlled pilot.
Not for automated individual credit decisions.

## Prohibited use
- Automated approve/deny of real applicants
- Ranking people without human oversight
- Claiming fairness certification from subgroup diagnostics alone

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
Subgroup grid reviewed with traffic-light flags. Gaps are diagnostic signals requiring investigation.

## Limitations
{chr(10).join(f"- {item}" for item in ev.limitations)}

## Monitoring plan
- Track score distribution drift (phase 2)
- Re-run subgroup grid on refresh cohorts
- Re-open risk register on metric regression
"""
    return ModelCardResponse(
        title=f"Model Card — {ev.model_name}",
        owner="Felipe Alirio Baruja / Portfolio Risk Review",
        intended_use=(
            "Human-in-the-loop review of analytical score systems before any pilot deployment."
        ),
        prohibited_use=[
            "Automated individual credit decisions",
            "Production lending without legal/compliance review",
            "Treating subgroup diagnostics as legal bias certification",
        ],
        training_data_summary=(
            "Synthetic credit-like applicant table with score, outcome, segment and region."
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
        ],
        markdown=markdown,
    )
