"""Shared recommendation policy for the RiskShield review board."""

from __future__ import annotations

from typing import Literal

Recommendation = Literal[
    "approve",
    "approve_with_conditions",
    "reject",
    "needs_more_evidence",
]


def recommend(
    *,
    auc_roc: float,
    ece: float,
    risk_flag_count: int,
    auc_floor: float = 0.65,
    ece_watch: float = 0.08,
) -> Recommendation:
    """Return a board suggestion.

    Plain ``approve`` is never returned — this lab always requires human
    residual-risk ownership.
    """
    if auc_roc < auc_floor:
        return "reject"
    if risk_flag_count > 0 or ece > ece_watch:
        return "needs_more_evidence"
    return "approve_with_conditions"
