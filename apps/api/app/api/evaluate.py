from fastapi import APIRouter

from app.models.schemas import EvaluateRequest, EvaluateResponse
from app.services.evaluation import evaluate_model

router = APIRouter(tags=["evaluate"])


@router.post("/evaluate", response_model=EvaluateResponse)
async def evaluate(body: EvaluateRequest):
    """Run performance, threshold and subgroup evaluation on the demo dataset."""
    return evaluate_model(threshold=body.threshold, subgroup=body.subgroup)
