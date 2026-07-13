# Technical decisions — RiskShield

## 1. Review board, not model trainer

**Decision:** Focus on governance UX (thresholds, subgroups, model card, approval).  
**Why:** Portfolio differentiation vs notebook training demos.  
**Trade-off:** No rich model zoo or AutoML.

## 2. Synthetic scores only

**Decision:** Two deterministic synthetic cases (credit default, churn).  
**Why:** Safe public demo, reproducible, no PII.  
**Trade-off:** Not domain-validated for real lending/retention.

## 3. Dual evaluation engines

**Decision:** Python FastAPI + TypeScript client engine with shared rules.  
**Why:** Public demo must survive without Python hosting.  
**Trade-off:** Must keep recommendation/metric rules in sync (covered by tests + docs).

## 4. Never plain “approve”

**Decision:** Board suggestion is `approve_with_conditions`, `needs_more_evidence`, or `reject`.  
**Why:** Avoid looking like automated model certification.  
**Trade-off:** Slightly stricter UX than a green-light dashboard.

## 5. Fairness as diagnostics

**Decision:** Subgroup flags compare recall gaps; labeled diagnostic only.  
**Why:** Honest responsible-AI communication for interviews.  
**Trade-off:** No demographic parity / equalized odds formal suite yet.

## 6. Explainability = correlation importance (MVP)

**Decision:** Absolute correlation with score, not SHAP.  
**Why:** Transparent and dependency-light for static export.  
**Trade-off:** Weaker local explanations; SHAP is roadmap.

## 7. Static export for Live Demo

**Decision:** Next.js `output: "export"` + GitHub Pages.  
**Why:** Reliable portfolio URL under Vercel free-tier pressure.  
**Trade-off:** No server components / no Node API routes in the public demo.
