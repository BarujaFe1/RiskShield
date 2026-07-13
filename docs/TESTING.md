# Testing — RiskShield

## Backend (FastAPI)

```bash
cd apps/api
python -m venv .venv
# Windows
.venv\Scripts\activate
# Linux/macOS
source .venv/bin/activate
pip install -r requirements.txt
pytest -q
ruff check app tests
```

Coverage focus:
- `/health`, `/api/cases`, `/api/demo`, `/api/evaluate`, `/api/model-card`, `/api/approve`
- Both score cases
- Human-review flags on responses

## Frontend (Next.js)

```bash
cd apps/web
npm install
npm run typecheck
npm run lint
npm run test
npm run build
```

Vitest covers `demo-engine`:
- case listing
- row cache
- evaluation outputs
- recommendation never plain `approve`
- human-review notices

## CI

GitHub Actions (`.github/workflows/ci.yml`) runs API ruff/pytest and web typecheck/lint/test/build.
