# Changelog — portfolio quality continuation

## 2026-07-13 — Decision pedagogy, risk export, methodology hardening

### Added
- Curated **decision examples** (reject / needs more evidence) in the Live Demo UI.
- **Risk register export** (CSV + Markdown) in the web UI and `GET /api/risk-register/export`.
- Shared recommendation helpers (`apps/api/.../recommendation.py`, `apps/web/lib/recommend.ts`).
- Docs: `PORTFOLIO_HANDOFF.md`, `DEMO_WALKTHROUGH.md`, `SCREENSHOTS.md`.
- Regression tests for recommendation policy, export, and methodology limits.

### Changed
- Stronger methodological limitations in evaluate responses, UI notices, and `/api/methodology`.
- README updated with honest status, export/examples, interview script, deploy caveat.

### Fixed
- Recommendation policy consolidated to reduce dual-engine drift.

### Known follow-up
- Merge + republish GitHub Pages so the public demo matches this branch.
