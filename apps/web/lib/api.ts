import type {
  ApprovalResponse,
  DemoSummary,
  EvaluateResponse,
  ModelCardResponse,
  ScoreCase,
  ScoreCaseId,
} from "@/types";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:8000";

export function getApiUrl() {
  return API_URL;
}

export async function fetchCases(): Promise<ScoreCase[]> {
  const res = await fetch(`${API_URL}/api/cases`, { cache: "no-store" });
  if (!res.ok) throw new Error("Failed to load score cases");
  const body = await res.json();
  return body.cases;
}

export async function fetchDemo(caseId: ScoreCaseId): Promise<DemoSummary> {
  const res = await fetch(
    `${API_URL}/api/demo?case_id=${encodeURIComponent(caseId)}`,
    { cache: "no-store" },
  );
  if (!res.ok) throw new Error("Failed to load demo dataset summary");
  return res.json();
}

export async function runEvaluate(
  caseId: ScoreCaseId,
  threshold = 0.5,
): Promise<EvaluateResponse> {
  const res = await fetch(`${API_URL}/api/evaluate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ case_id: caseId, threshold }),
  });
  if (!res.ok) {
    const detail = await res.text();
    throw new Error(detail || "Evaluate request failed");
  }
  return res.json();
}

export async function fetchModelCard(caseId: ScoreCaseId): Promise<ModelCardResponse> {
  const res = await fetch(
    `${API_URL}/api/model-card?case_id=${encodeURIComponent(caseId)}`,
    { cache: "no-store" },
  );
  if (!res.ok) throw new Error("Failed to load model card");
  return res.json();
}

export async function submitApproval(body: {
  case_id: ScoreCaseId;
  decision: EvaluateResponse["recommendation"];
  reviewer?: string;
  conditions?: string[];
  residual_risk_notes?: string;
}): Promise<ApprovalResponse> {
  const res = await fetch(`${API_URL}/api/approve`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const detail = await res.text();
    throw new Error(detail || "Approval request failed");
  }
  return res.json();
}
