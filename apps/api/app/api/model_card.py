from fastapi import APIRouter

from app.models.schemas import ModelCardResponse
from app.services.model_card import build_model_card

router = APIRouter(tags=["model-card"])


@router.get("/model-card", response_model=ModelCardResponse)
async def model_card():
    """Return a living model card for the demo score system."""
    return build_model_card()
