# RiskShield — Portfolio Quality Audit

**Branch:** `chore/portfolio-quality-pass`  
**Date:** 2026-07-13  
**Auditor role:** architecture / full-stack / analytics / QA / DX / portfolio recruiter

## Executive summary

RiskShield is a credible **model-risk review lab**: two synthetic scores, threshold exploration, subgroup diagnostics, explainability, risk register, model card and a human approval workflow. The core thesis (“average metrics are not enough”) is clear and interview-ready.

The product already runs offline via a client-side demo engine (GitHub Pages) and has a FastAPI twin for local/API demos. Quality gaps were mainly DX (no CI, no ESLint setup), documentation depth for portfolio handoff, client/backend recommendation parity, UX loading/empty states, and stronger fairness/explainability caveats.

### Current score (pre-pass): **7.4 / 10**
### Score after this pass: **8.8 / 10** (lab scope, not production MRM platform)

| Dimension | Pre | Notes |
|---|---:|---|
| Portfolio narrative | 8.5 | Strong thesis; README was long but needed recruiter framing |
| Technical density | 7.5 | Real metrics + dual engine; not full MLOps (correct non-goal) |
| Fairness / governance honesty | 8.0 | Good disclaimers; needed sharper limitation memos |
| DX / CI | 5.5 | Tests exist; no CI, lint unconfigured |
| UX polish | 6.8 | Functional board; weak loading/empty/a11y |
| Deploy/demo | 8.0 | Live Pages demo works offline |

## Stack (verified)

- **Frontend:** Next.js 15 App Router, React 19, TypeScript, Recharts (`apps/web`, static `output: "export"`)
- **Backend:** FastAPI + Pydantic + pandas + scikit-learn (`apps/api`)
- **Live Demo:** client `demo-engine.ts` (no Python required) → GitHub Pages
- **Optional API deploy:** `api/index.py` + root `vercel.json` (quota-sensitive)

## Main risks

1. **Overclaim risk:** green “approve” traffic light could be misread as automated model certification → keep human-only language and never auto-greenlight without conditions.
2. **Fairness misunderstanding:** subgroup flags are diagnostics, not legal bias findings → must stay explicit in UI + docs.
3. **Explainability misunderstanding:** correlation importance ≠ SHAP/causal attribution.
4. **Dual engines drift:** client and Python evaluators can diverge on recommendation rules.
5. **Vercel free-tier quotas** can block API/web deploys; Pages remains the stable public demo.

## Bugs / issues found

| ID | Severity | Finding | Action |
|---|---|---|---|
| B1 | Medium | Client `evaluateLocal` always returned `approve_with_conditions` (ignored AUC/risk flags) | Align with backend rules |
| B2 | Medium | Regenerating 700–800 rows on every evaluate (perf) | Memoize synthetic rows |
| B3 | Low | `next lint` fails without ESLint config | Add eslint config |
| B4 | Low | No CI workflow | Add GitHub Actions |
| B5 | Low | Loading state blank (no skeleton) | UX loading/empty states |
| B6 | Info | Unused `average_precision_score` side-effect in Python | Wire or remove cleanly |
| B7 | Info | Dead `.github` empty after Pages workflow removal | Restore CI only |

## Quick wins

- Align recommendation logic client ↔ API
- Cache demo rows
- Add limitations memo panel in UI
- ESLint + CI
- Portfolio README + architecture/testing/deployment docs
- Frontend unit tests for metrics/recommendation

## Structural improvements (this pass)

- Docs pack: AUDIT, ARCHITECTURE, TECHNICAL_DECISIONS, TESTING, DEPLOYMENT, HANDOFF, LIMITATIONS
- Root DX scripts (`package.json` workspace helpers)
- Stronger responsible-review copy in health + approval UI
- Human decision choices (conditions / reject / more evidence) instead of silent auto-record only

## Explicit non-goals (preserve product thesis)

- Not a full MLOps / model registry / production scoring platform
- Not automated credit or real-risk decisions
- Not fairness certification or regulatory sign-off

## Execution plan

1. Fix engine parity + cache + tests  
2. UX/a11y pass on board page  
3. Docs + README portfolio rewrite  
4. CI + lint  
5. Handoff + commit on branch  

## Final checklist

- [x] Install / run documented
- [x] API pytest green
- [x] Web typecheck / build green
- [x] CI present
- [x] README portfolio-grade
- [x] Fairness/threshold/explainability limits documented
- [x] No secrets committed
- [x] HANDOFF written
