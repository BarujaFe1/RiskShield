# Portfolio handoff — RiskShield

**Branch:** `chore/portfolio-quality-pass`  
**Date:** 2026-07-13  
**Owner:** Felipe Alirio Baruja  
**Recommendation:** **selecionado / laboratório** (LAB ONLY card; not “destaque enterprise”)

## Summary

RiskShield is a human review board lab for analytical scores: thresholds, subgroup diagnostics, correlational explainability, risk register (with export), curated reject/needs-more-evidence examples, model card and auditable human decisions. Synthetic data only. No real credit automation.

## Before → After (this pass)

| Area | Before | After |
|---|---|---|
| Decision pedagogy | Weak / implicit | Curated decision examples panel |
| Risk register | Table only | CSV + Markdown export (UI + API) |
| Methodology copy | Present but scattered | Stronger limits in UI, engines, `/api/methodology` |
| Recommendation policy | Duplicated logic | Shared `recommend()` (Python + TS) |
| Tests | 8 API + demo-engine Vitest | + export, recommendation, examples, methodology |
| Docs | HANDOFF / AUDIT | + PORTFOLIO_HANDOFF, DEMO walkthrough, screenshots guide, CHANGELOG |

## Commands (reproduce)

```bash
# API
cd apps/api
.venv\Scripts\python -m pytest -q
.venv\Scripts\ruff check app tests   # if ruff installed

# Web
cd apps/web
npm run typecheck
npm run lint
npm run test
npm run build
```

## Canonical links

- Repo: https://github.com/BarujaFe1/RiskShield  
- Live Demo: https://barujafe1.github.io/RiskShield/  
- Portfolio: https://barujafe.vercel.app/  
- PR quality pass: https://github.com/BarujaFe1/RiskShield/pull/1  

## Deploy caveat (P1)

Public GitHub Pages may still serve an **older** build until `chore/portfolio-quality-pass` is merged and `gh-pages` is republished. Do not claim the Live Demo already shows Decision examples / Export until verified in the browser.

## Limitations (honest)

- Fairness = diagnostic, not certification.  
- Explainability = correlation, not SHAP/causal.  
- Dual engines can drift if policy changes in only one place (mitigated by shared recommend helpers + tests).  
- No Playwright E2E in CI yet (critical path covered by unit/API tests).  
- Screenshots in `assets/` may still be generative placeholders until capture guide is followed.

## Next steps

1. Merge PR #1 → republish `gh-pages`.  
2. Capture real screenshots (see `docs/SCREENSHOTS.md`).  
3. Keep portfolio card `lab: true`, `featured: false` until demo URL matches branch.  
4. Optional: Playwright smoke for threshold → export → decision.

## Interview one-liner

“I built a review board that treats reject and needs-more-evidence as first-class outcomes — because average AUC is not a ship decision.”
