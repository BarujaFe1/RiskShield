from fastapi import APIRouter, Query

from app.services.demo_data import list_cases, load_demo_summary

router = APIRouter(tags=["demo"])


@router.get("/cases")
async def demo_cases():
    """List available synthetic score cases for the review board."""
    return {
        "cases": list_cases(),
        "human_review_required": True,
        "notice": (
            "Demo scores only. Human review is mandatory — "
            "no automated credit or real-risk decisions."
        ),
    }


@router.get("/demo")
async def demo_dataset(
    case_id: str = Query("credit_default", description="Score case id"),
):
    """Return summary of a synthetic score review demo dataset."""
    return load_demo_summary(case_id)
