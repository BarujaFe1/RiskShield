# Demo walkthrough (3–5 minutes)

Audience: analytics engineering / data product / analytical full-stack interviews.

## Prep (30s)

- Open Live Demo: https://barujafe1.github.io/RiskShield/  
  *(If Decision examples / Export missing, run local `apps/web` — Pages may lag until republish.)*
- Or: `cd apps/web && npm run dev`
- Have GitHub README open for architecture diagram.

## Script

### 0:00–0:40 — Hook
“RiskShield is a **human review board** for scores. Average AUC is not a ship decision. This lab never automates real credit.”

Point to Responsible Model Review Notice.

### 0:40–1:30 — Score + threshold
1. Select **Credit default** (or Churn).  
2. Show scorecard metrics.  
3. Move **threshold**; re-evaluate; show precision/recall trade-off on the curve.

Say: “Threshold is a business operating point owned by humans.”

### 1:30–2:20 — Subgroups + explainability
1. Open **Subgroup grid** — call out `risk` / `watch` as **diagnostics**, not certification.  
2. Open **Explainability** — “absolute correlation with the score — not SHAP, not causal.”

### 2:20–3:10 — Risk register + export
1. Scroll to **Risk register**.  
2. Click **Export CSV** (or Markdown).  
3. Say: “Lab artifact for handoff — not a production control plane.”

### 3:10–4:10 — Reject / more evidence
1. Open **Decision examples**.  
2. Walk one **reject** (weak ranking) and one **needs more evidence** (subgroup or calibration).  
3. Emphasize evidence checklist and “not a claim” footnotes.

### 4:10–5:00 — Human decision + close
1. Approval panel: engine suggestion ≠ production gate.  
2. Record **Needs more evidence** or **Approve with conditions**.  
3. Close with limitations memo + dual-engine architecture (Pages offline + FastAPI local).

## Anti-claims (say out loud)

- Not enterprise MRM / GRC.  
- Not fairness certification.  
- Not automated lending.  
- Not production monitoring SLA.
