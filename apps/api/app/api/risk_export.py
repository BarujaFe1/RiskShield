from fastapi import APIRouter, Query
from fastapi.responses import PlainTextResponse

from app.services.evaluation import evaluate_model

router = APIRouter(tags=["risk-register"])


def _csv_escape(value: str) -> str:
    if any(ch in value for ch in [",", '"', "\n"]):
        return '"' + value.replace('"', '""') + '"'
    return value


@router.get("/risk-register/export")
async def export_risk_register(
    case_id: str = Query("credit_default"),
    threshold: float = Query(0.5, ge=0.05, le=0.95),
    format: str = Query("csv", pattern="^(csv|md|markdown)$"),
):
    """Export the current risk register as CSV or Markdown (lab artifact)."""
    ev = evaluate_model(threshold=threshold, case_id=case_id)
    if format in {"md", "markdown"}:
        rows = "\n".join(
            f"| {r.id} | {r.title.replace('|', '/')} | {r.severity} | {r.status} | "
            f"{r.mitigation.replace('|', '/')} |"
            for r in ev.risk_register
        )
        body = (
            f"# Risk register export\n\n"
            f"- **Case:** {ev.case_id}\n"
            f"- **Model:** {ev.model_name}\n"
            f"- **Threshold:** {ev.threshold}\n"
            f"- **Human review required:** YES\n"
            f"- **Notice:** Synthetic lab export — not a production control-plane artifact.\n\n"
            f"| ID | Title | Severity | Status | Mitigation |\n"
            f"|---|---|---|---|---|\n"
            f"{rows}\n"
        )
        return PlainTextResponse(
            body,
            media_type="text/markdown; charset=utf-8",
            headers={
                "Content-Disposition": f'attachment; filename="risk-register-{ev.case_id}.md"'
            },
        )

    lines = [
        "case_id,model_name,threshold,id,title,severity,status,mitigation",
    ]
    for r in ev.risk_register:
        lines.append(
            ",".join(
                [
                    ev.case_id,
                    ev.model_name,
                    str(ev.threshold),
                    r.id,
                    _csv_escape(r.title),
                    r.severity,
                    r.status,
                    _csv_escape(r.mitigation),
                ]
            )
        )
    csv_body = "\n".join(lines) + "\n"
    return PlainTextResponse(
        csv_body,
        media_type="text/csv; charset=utf-8",
        headers={
            "Content-Disposition": f'attachment; filename="risk-register-{ev.case_id}.csv"'
        },
    )
