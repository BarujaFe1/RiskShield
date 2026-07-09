from fastapi import APIRouter, Query

from app.models.schemas import ModelCardResponse
from app.services.model_card import build_model_card

router = APIRouter(tags=["model-card"])


@router.get("/model-card", response_model=ModelCardResponse)
async def model_card(
    case_id: str = Query("credit_default", description="Score case id"),
):
    """Return a living model card for the selected demo score system."""
    return build_model_card(case_id=case_id)
