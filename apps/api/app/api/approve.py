from fastapi import APIRouter

from app.models.schemas import ApprovalRequest, ApprovalResponse
from app.services.approval import submit_approval

router = APIRouter(tags=["approval"])


@router.post("/approve", response_model=ApprovalResponse)
async def approve(body: ApprovalRequest):
    """Record a review decision with risk acceptance notes."""
    return submit_approval(body)
