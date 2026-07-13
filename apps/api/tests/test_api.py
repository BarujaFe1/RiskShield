from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def test_health():
    res = client.get("/health")
    assert res.status_code == 200
    assert res.json()["status"] == "ok"


def test_cases():
    res = client.get("/api/cases")
    assert res.status_code == 200
    body = res.json()
    assert body["human_review_required"] is True
    ids = {c["id"] for c in body["cases"]}
    assert ids == {"credit_default", "churn_risk"}


def test_demo_summary_credit():
    res = client.get("/api/demo?case_id=credit_default")
    assert res.status_code == 200
    body = res.json()
    assert body["rows"] > 100
    assert "model_score" in body["columns"]
    assert body["human_review_required"] is True


def test_demo_summary_churn():
    res = client.get("/api/demo?case_id=churn_risk")
    assert res.status_code == 200
    body = res.json()
    assert body["rows"] > 100
    assert "churn_score" in body["columns"]


def test_evaluate_default_threshold():
    res = client.post(
        "/api/evaluate",
        json={"case_id": "credit_default", "threshold": 0.5},
    )
    assert res.status_code == 200
    body = res.json()
    assert "global_metrics" in body
    assert 0.0 <= body["global_metrics"]["auc_roc"] <= 1.0
    assert len(body["subgroups"]) >= 2
    assert len(body["threshold_curve"]) >= 5
    assert body["human_review_required"] is True
    assert body["recommendation"] in {
        "approve",
        "approve_with_conditions",
        "reject",
        "needs_more_evidence",
    }
    # Lab policy: never treat plain approve as the default ship signal in tests of happy path
    assert "Human review" in body["disclaimer"] or "does not authorize" in body["disclaimer"]


def test_evaluate_churn():
    res = client.post(
        "/api/evaluate",
        json={"case_id": "churn_risk", "threshold": 0.45},
    )
    assert res.status_code == 200
    body = res.json()
    assert body["case_id"] == "churn_risk"
    assert body["global_metrics"]["auc_roc"] > 0.5


def test_model_card():
    res = client.get("/api/model-card?case_id=credit_default")
    assert res.status_code == 200
    body = res.json()
    assert "markdown" in body
    assert body["human_review_required"] is True


def test_approval_flow():
    res = client.post(
        "/api/approve",
        json={
            "case_id": "credit_default",
            "decision": "approve_with_conditions",
            "reviewer": "test-reviewer",
            "conditions": ["Monitor subgroup retail weekly"],
            "residual_risk_notes": "Synthetic demo only — human review mandatory",
        },
    )
    assert res.status_code == 200
    body = res.json()
    assert body["traffic_light"] == "amber"
    assert body["audit_id"].startswith("RSB-")
    assert body["human_review_required"] is True


def test_recommendation_policy_never_plain_approve():
    from app.services.recommendation import recommend

    assert recommend(auc_roc=0.9, ece=0.01, risk_flag_count=0) == "approve_with_conditions"
    assert recommend(auc_roc=0.6, ece=0.01, risk_flag_count=0) == "reject"
    assert recommend(auc_roc=0.8, ece=0.01, risk_flag_count=2) == "needs_more_evidence"
    assert recommend(auc_roc=0.8, ece=0.09, risk_flag_count=0) == "needs_more_evidence"


def test_risk_register_export_csv():
    res = client.get("/api/risk-register/export?case_id=credit_default&threshold=0.5&format=csv")
    assert res.status_code == 200
    assert "text/csv" in res.headers["content-type"]
    text = res.text
    assert "case_id,model_name,threshold" in text
    assert "RSK-" in text
    assert "credit_default" in text


def test_risk_register_export_markdown():
    res = client.get("/api/risk-register/export?case_id=churn_risk&format=md")
    assert res.status_code == 200
    text = res.text
    assert "Risk register export" in text
    assert "Human review required" in text
    assert "churn_risk" in text


def test_methodology_limits_are_explicit():
    res = client.get("/api/methodology")
    assert res.status_code == 200
    body = res.json()
    assert "explainability_notes" in body
    joined = " ".join(body["limitations"] + body["fairness_notes"]).lower()
    assert "certification" in joined or "diagnostic" in joined
