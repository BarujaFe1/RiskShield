# RiskShield Model Board

**Human review board for analytical scores — thresholds, subgroups, explainability, risk register and approval.**  
*Board de revisão humana para sistemas de score — sem automação de crédito/risco real.*

[![Live Demo](https://img.shields.io/badge/Live%20Demo-GitHub%20Pages-d4a017?style=for-the-badge)](https://barujafe1.github.io/RiskShield/)
[![Next.js](https://img.shields.io/badge/Next.js-15-000000?style=for-the-badge&logo=nextdotjs)](https://nextjs.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-Python-009688?style=for-the-badge&logo=fastapi)](https://fastapi.tiangolo.com/)
[![Responsible ML](https://img.shields.io/badge/Human%20Review-Mandatory-22C55E?style=for-the-badge)](./docs/LIMITATIONS.md)

<p align="center">
  <img src="./assets/hero-cover.png" alt="RiskShield hero" width="100%" />
</p>

> **Responsible Model Review Notice**  
> Revisão humana é obrigatória. RiskShield **não automatiza** crédito, lending nem decisões de risco real.  
> Fairness flags are diagnostics — not legal certification. See [docs/LIMITATIONS.md](./docs/LIMITATIONS.md).

### Live Demo
- **App:** [https://barujafe1.github.io/RiskShield/](https://barujafe1.github.io/RiskShield/)
- **Scores:** Credit Default + Churn Risk (synthetic)
- **Repo:** [github.com/BarujaFe1/RiskShield](https://github.com/BarujaFe1/RiskShield)

---

## Problem

Models and scores often look good on average and still fail on:

- a poorly chosen threshold;
- subgroup gaps;
- undocumented intended/prohibited use;
- missing residual-risk ownership.

That matters in credit, churn, HR, healthcare-adjacent analytics and any decision that affects people or money.

## Solution

RiskShield is a **review board lab**: it turns a score+outcome table into evidence a human committee can challenge — performance, calibration signals, thresholds, subgroups, explainability, risk register, model card and an auditable decision.

It does **not** train many models and does **not** replace compliance sign-off.

## Core features

1. **Two synthetic score cases** — credit default & churn risk  
2. **Performance scorecard** — AUC, precision, recall, F1, Brier, ECE  
3. **Threshold explorer** — operating-point trade-offs  
4. **Subgroup grid** — diagnostic ok/watch/risk flags  
5. **Explainability panel** — transparent correlation importance (not SHAP)  
6. **Risk register + model card**  
7. **Human approval workflow** — conditions / more evidence / reject (no plain auto-approve)

## Architecture

```text
Synthetic score case
  → metrics @ threshold
  → threshold sweep
  → subgroup diagnostics
  → explainability + risk register
  → model card
  → human board decision
```

Dual engines: FastAPI (local/API) + TypeScript demo-engine (GitHub Pages offline). Details in [docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md).

## Stack

- Next.js 15 · React 19 · TypeScript · Recharts  
- FastAPI · Pydantic · pandas · scikit-learn · pytest  

## Quick start

### Prerequisites
Node 20+, Python 3.10+ (3.12 preferred), Git.

### Windows one-click
```bash
start.bat
```

### Manual

**API**
```bash
cd apps/api
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

**Web**
```bash
cd apps/web
npm install
npm run dev
```

Optional: `NEXT_PUBLIC_API_URL=http://127.0.0.1:8000`  
Without it, the UI uses the offline demo engine.

### Env
Copy `.env.example` → `.env` (never commit secrets).

## Tests

```bash
# API
cd apps/api && .venv\Scripts\python -m pytest -q

# Web
cd apps/web && npm run typecheck && npm run lint && npm run test && npm run build
```

See [docs/TESTING.md](./docs/TESTING.md).

## Technical decisions & trade-offs

Documented in [docs/TECHNICAL_DECISIONS.md](./docs/TECHNICAL_DECISIONS.md).

Highlights:
- review board > trainer;
- synthetic data only;
- dual engines for demo resilience;
- never plain approve;
- fairness as diagnostics;
- correlation explainability in MVP.

## Status

| Item | Status |
|---|---|
| MVP board | ✅ |
| Live Demo (Pages) | ✅ |
| Offline engine | ✅ |
| FastAPI local | ✅ |
| CI | ✅ |
| SHAP / drift / registry | ⏳ roadmap |

## Roadmap

- **Phase 2:** drift, challenger, robustness, kill-switch simulation  
- **Phase 3:** registry, scoring API logs, post-deploy monitoring  

Non-goals: full MLOps replacement; automated individual decisions.

## What this project demonstrates

- Classification metrics beyond average accuracy  
- Threshold-as-business-decision thinking  
- Subgroup inspection habits  
- Model card / risk register discipline  
- Responsible analytics communication  
- Full-stack delivery (Next.js + FastAPI) with a resilient static demo  

## How I’d present this in an interview

1. **Hook:** “Average AUC is not a ship decision.”  
2. **Walk the board:** threshold → subgroup flag → limitation memo → human decision.  
3. **Call out honesty:** diagnostic fairness ≠ legal certification; correlation ≠ causation.  
4. **Architecture:** why offline engine + API twin exists for portfolio reliability.  
5. **Close:** show readiness checklist and residual-risk ownership.

Pitch notes: [docs/portfolio_pitch.md](./docs/portfolio_pitch.md)

## Author

**Felipe Alirio Baruja**  
Portfolio: [barujafe.vercel.app](https://barujafe.vercel.app/) · GitHub: [@BarujaFe1](https://github.com/BarujaFe1)

## License

MIT © 2026 Felipe Alirio Baruja
