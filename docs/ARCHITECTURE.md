# Architecture — RiskShield Model Board

## Purpose

RiskShield is a **human review board** for analytical score systems. It is intentionally **not** a training platform, model registry, or production scoring API.

## High-level layout

```text
RiskShield/
├── apps/
│   ├── web/                 # Next.js static board (Live Demo)
│   │   ├── app/             # UI pages
│   │   ├── components/      # Charts / UI pieces
│   │   ├── lib/
│   │   │   ├── api.ts       # API client with offline fallback
│   │   │   └── demo-engine.ts  # Client-side evaluation engine
│   │   └── types/
│   └── api/                 # FastAPI evaluation services
│       ├── app/api/         # REST routers
│       ├── app/services/    # Domain logic
│       └── tests/
├── api/index.py             # Optional Vercel Python entry
├── data/seed/               # Synthetic CSV demos
├── docs/                    # Portfolio + engineering docs
└── scripts/                 # Seed/asset generation
```

## Dual-engine design

| Mode | Path | When |
|---|---|---|
| **Offline Live Demo** | `apps/web/lib/demo-engine.ts` | GitHub Pages / static export; no Python |
| **API mode** | FastAPI `/api/evaluate` etc. | Local `start.bat` or optional Vercel API |

`lib/api.ts` tries `NEXT_PUBLIC_API_URL` first and falls back to the client engine. This keeps the public demo resilient when Python hosting quotas fail.

## Domain flow

```text
Select synthetic score case
  → Load score + outcome table
  → Global metrics @ threshold
  → Threshold sweep
  → Subgroup diagnostics (ok/watch/risk)
  → Feature importance (correlation)
  → Risk register + model card
  → Human board decision (no plain auto-approve)
```

## Responsibility boundaries

- **In scope:** review evidence, thresholds, subgroup gaps, documentation, residual risk.
- **Out of scope:** automated credit/risk actions, fairness legal certification, full MLOps.

## Key modules

- `apps/api/app/services/evaluation.py` — metrics, thresholds, subgroups, recommendation
- `apps/api/app/services/model_card.py` — living model card markdown
- `apps/api/app/services/approval.py` — simulated audit trail
- `apps/web/lib/demo-engine.ts` — deterministic synthetic data + metrics for Pages
