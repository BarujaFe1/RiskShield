import type {
  ApprovalResponse,
  DemoSummary,
  EvaluateResponse,
  ModelCardResponse,
} from "@/types";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:8000";

export async function fetchDemo(): Promise<DemoSummary> {
  const res = await fetch(`${API_URL}/api/demo`, { cache: "no-store" });
  if (!res.ok) throw new Error("Failed to load demo dataset summary");
  return res.json();
}

export async function runEvaluate(threshold = 0.5): Promise<EvaluateResponse> {
  const res = await fetch(`${API_URL}/api/evaluate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ threshold }),
  });
  if (!res.ok) {
    const detail = await res.text();
    throw new Error(detail || "Evaluate request failed");
  }
  return res.json();
}

export async function fetchModelCard(): Promise<ModelCardResponse> {
  const res = await fetch(`${API_URL}/api/model-card`, { cache: "no-store" });
  if (!res.ok) throw new Error("Failed to load model card");
  return res.json();
}

export async function submitApproval(body: {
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
