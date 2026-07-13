# Limitations — fairness, thresholds, explainability

This document exists so RiskShield is **not** misread as an automated model approval system.

## Human review is mandatory

- The board records a **human** decision.
- Plain automated “approve” is unavailable in the lab UI.
- Traffic lights are audit UX, not production control-plane gates.

## Fairness / subgroup analysis

- Flags (`ok` / `watch` / `risk`) compare subgroup recall vs global recall.
- They are **diagnostic signals** for discussion.
- They are **not**:
  - legal bias determinations;
  - fairness certification;
  - demographic parity / equalized odds guarantees;
  - permission to ship a model.

## Thresholds

- Precision, recall, F1 and predicted positive rate change with the cut-off.
- Choosing a threshold is a **business + risk** decision, not a pure ML metric optimum.
- Always document the operating point and owners.

## Explainability

- MVP feature importance uses absolute correlation with the score.
- This is **not** causal attribution.
- This is **not** SHAP / Integrated Gradients (optional later).
- Do not treat feature ranks as proof of “why someone was scored”.

## Data

- Demo cases are **synthetic**.
- Not suitable for real credit underwriting or real retention penalties.

## Risk register export

- CSV/Markdown exports are **lab artifacts** for demos and handoffs.
- They are **not** production control-plane records or compliance evidence packs.

## Engine suggestions

- Lab heuristics: AUC floor (~0.65), ECE watch (~0.08), subgroup `risk` flags.
- Suggestions never replace a human board decision.

## What this project demonstrates instead

- Model risk thinking beyond average AUC
- Threshold trade-offs
- Subgroup inspection habits
- Model card + risk register discipline
- Responsible analytics communication
