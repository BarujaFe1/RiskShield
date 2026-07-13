# Deployment — RiskShield

## Public Live Demo (recommended)

**URL:** https://barujafe1.github.io/RiskShield/

Built as a static Next export (`apps/web`, `output: "export"`) and published to the `gh-pages` branch.

Rebuild Pages artifact locally:

```bash
cd apps/web
set GITHUB_PAGES=true   # Windows PowerShell: $env:GITHUB_PAGES="true"
npm run build
# deploy apps/web/out to gh-pages (with .nojekyll)
```

## Local full stack

```bash
# from repo root
start.bat
# or manually:
# API :8000  /  Web :3000
```

Set frontend to local API:

```bash
# apps/web
set NEXT_PUBLIC_API_URL=http://127.0.0.1:8000
npm run dev
```

## Optional Vercel API

Root `vercel.json` + `api/index.py` can host FastAPI.  
Free-tier daily deployment quotas may block publishes — the offline Pages demo remains the stable portfolio link.

If deploying API + web separately (CausalForge pattern):

1. Deploy API project from repo root (`riskshield-api`)
2. Deploy web from `apps/web` with `NEXT_PUBLIC_API_URL=https://<api-domain>`
3. Keep CORS allowlist for `*.vercel.app`

## Environment

See `.env.example`. Never commit real secrets.
