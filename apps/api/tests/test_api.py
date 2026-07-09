from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def test_health():
    res = client.get("/health")
    assert res.status_code == 200
    assert res.json()["status"] == "ok"


def test_demo_summary():
    res = client.get("/api/demo")
    assert res.status_code == 200
    body = res.json()
    assert body["rows"] > 100
    assert "model_score" in body["columns"]


def test_evaluate_default_threshold():
    res = client.post("/api/evaluate", json={"threshold": 0.5})
    assert res.status_code == 200
    body = res.json()
    assert "global_metrics" in body
    assert 0.0 <= body["global_metrics"]["auc_roc"] <= 1.0
    assert len(body["subgroups"]) >= 2
    assert len(body["threshold_curve"]) >= 5
    assert body["recommendation"] in {
        "approve",
        "approve_with_conditions",
        "reject",
        "needs_more_evidence",
    }


def test_model_card():
    res = client.get("/api/model-card")
    assert res.status_code == 200
    assert "markdown" in res.json()


def test_approval_flow():
    res = client.post(
        "/api/approve",
        json={
            "decision": "approve_with_conditions",
            "reviewer": "test-reviewer",
            "conditions": ["Monitor subgroup retail weekly"],
            "residual_risk_notes": "Synthetic demo only",
        },
    )
    assert res.status_code == 200
    body = res.json()
    assert body["traffic_light"] == "amber"
    assert body["audit_id"].startswith("RSB-")
