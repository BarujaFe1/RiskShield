from __future__ import annotations

import uuid

from app.models.schemas import ApprovalRequest, ApprovalResponse


def submit_approval(body: ApprovalRequest) -> ApprovalResponse:
    light = {
        "approve": "green",
        "approve_with_conditions": "amber",
        "needs_more_evidence": "amber",
        "reject": "red",
    }[body.decision]

    return ApprovalResponse(
        decision=body.decision,
        reviewer=body.reviewer,
        conditions=body.conditions,
        residual_risk_notes=body.residual_risk_notes,
        audit_id=f"RSB-{uuid.uuid4().hex[:10].upper()}",
        message=(
            "Decision recorded in the local review board audit trail. "
            "This is a portfolio simulation — not a production control plane."
        ),
        traffic_light=light,  # type: ignore[arg-type]
    )
