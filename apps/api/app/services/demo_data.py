from __future__ import annotations

from pathlib import Path

import pandas as pd

ROOT = Path(__file__).resolve().parents[4]
SEED_PATH = ROOT / "data" / "seed" / "credit_score_review_demo.csv"


def load_demo_frame() -> pd.DataFrame:
    if not SEED_PATH.exists():
        raise FileNotFoundError(
            f"Demo seed missing at {SEED_PATH}. Run scripts/generate_assets_and_seed.py"
        )
    return pd.read_csv(SEED_PATH)


def load_demo_summary() -> dict:
    df = load_demo_frame()
    return {
        "name": "Synthetic Credit Score Review Demo",
        "description": (
            "Synthetic applicant-level scores with binary default outcome, "
            "segment and region subgroups for model review exercises."
        ),
        "rows": int(len(df)),
        "columns": list(df.columns),
        "outcome_rate": float(df["defaulted"].mean()),
        "segments": sorted(df["segment"].unique().tolist()),
        "regions": sorted(df["region"].unique().tolist()),
        "score_min": float(df["model_score"].min()),
        "score_max": float(df["model_score"].max()),
        "path": str(SEED_PATH.relative_to(ROOT)).replace("\\", "/"),
        "notice": (
            "Synthetic data for portfolio demonstration only. "
            "Not real credit decisions and not suitable for production lending."
        ),
    }
