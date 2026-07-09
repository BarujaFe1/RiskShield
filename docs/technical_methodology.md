# Technical methodology — RiskShield Model Board

## Evaluation core
- **AUC-ROC:** ranking quality independent of a single threshold
- **Precision / Recall / F1:** operating-point metrics at a chosen threshold
- **Brier score:** probability error sensitive to calibration
- **ECE:** Expected Calibration Error across probability bins

## Threshold explorer
Sweeps thresholds from 0.10 to 0.90 and records precision, recall, F1 and predicted positive rate so reviewers can see volume vs quality trade-offs.

## Subgroup grid
Computes metrics by `segment` and `region`. Flags:
- `ok` — gap vs global recall < 0.08
- `watch` — gap ≥ 0.08 or small sample
- `risk` — gap ≥ 0.15

These flags are **diagnostic**, not legal determinations of bias.

## Explainability (MVP)
Feature importance uses absolute correlation with `model_score` for transparency. Optional SHAP can be added later without changing the board workflow.

## Approval workflow
Records a simulated board decision with traffic light:
- green = approve
- amber = approve with conditions / needs more evidence
- red = reject

## Scope boundary
RiskShield is a **review board**, not a full MLOps platform. It does not train many models, host production scoring, or replace compliance sign-off.
