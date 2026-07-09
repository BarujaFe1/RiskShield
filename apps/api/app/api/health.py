from fastapi import APIRouter

router = APIRouter(tags=["health"])


@router.get("/health")
async def health():
    return {
        "status": "ok",
        "service": "riskshield-api",
        "version": "0.1.0",
        "notice": (
            "Models should not go to production only because average metrics look good. "
            "Review thresholds, subgroups, limitations and approval evidence."
        ),
    }
