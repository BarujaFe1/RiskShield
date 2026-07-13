from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api import approve, demo, evaluate, health, methodology, model_card, risk_export

app = FastAPI(
    title="RiskShield Model Board API",
    description=(
        "Human review board for analytical scores: performance, thresholds, "
        "subgroup fairness, explainability, risk register and approval workflow. "
        "Demo only — never automates real credit or risk decisions."
    ),
    version="0.1.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "https://riskshield.vercel.app",
        "https://riskshield-barujafe1s-projects.vercel.app",
        "https://riskshield-barujafe1-barujafe1s-projects.vercel.app",
    ],
    allow_origin_regex=r"https://.*\.vercel\.app",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(health.router)
app.include_router(demo.router, prefix="/api")
app.include_router(evaluate.router, prefix="/api")
app.include_router(model_card.router, prefix="/api")
app.include_router(approve.router, prefix="/api")
app.include_router(risk_export.router, prefix="/api")
app.include_router(methodology.router, prefix="/api")
