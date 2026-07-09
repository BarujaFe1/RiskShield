import type {
  ApprovalResponse,
  DemoSummary,
  EvaluateResponse,
  ModelCardResponse,
  ScoreCase,
  ScoreCaseId,
} from "@/types";
import {
  buildModelCardLocal,
  evaluateLocal,
  listCases,
  loadDemoSummary,
  submitApprovalLocal,
} from "@/lib/demo-engine";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "";

export function getApiUrl() {
  return API_URL || "client://demo-engine (offline-capable Live Demo)";
}

async function tryApi<T>(path: string, init?: RequestInit): Promise<T | null> {
  if (!API_URL) return null;
  try {
    const res = await fetch(`${API_URL}${path}`, { cache: "no-store", ...init });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

export async function fetchCases(): Promise<ScoreCase[]> {
  const remote = await tryApi<{ cases: ScoreCase[] }>("/api/cases");
  if (remote?.cases?.length) return remote.cases;
  return listCases();
}

export async function fetchDemo(caseId: ScoreCaseId): Promise<DemoSummary> {
  const remote = await tryApi<DemoSummary>(
    `/api/demo?case_id=${encodeURIComponent(caseId)}`,
  );
  if (remote) return remote;
  return loadDemoSummary(caseId);
}

export async function runEvaluate(
  caseId: ScoreCaseId,
  threshold = 0.5,
): Promise<EvaluateResponse> {
  const remote = await tryApi<EvaluateResponse>("/api/evaluate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ case_id: caseId, threshold }),
  });
  if (remote) return remote;
  return evaluateLocal(caseId, threshold);
}

export async function fetchModelCard(caseId: ScoreCaseId): Promise<ModelCardResponse> {
  const remote = await tryApi<ModelCardResponse>(
    `/api/model-card?case_id=${encodeURIComponent(caseId)}`,
  );
  if (remote) return remote;
  return buildModelCardLocal(caseId);
}

export async function submitApproval(body: {
  case_id: ScoreCaseId;
  decision: EvaluateResponse["recommendation"];
  reviewer?: string;
  conditions?: string[];
  residual_risk_notes?: string;
}): Promise<ApprovalResponse> {
  const remote = await tryApi<ApprovalResponse>("/api/approve", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (remote) return remote;
  return submitApprovalLocal(body);
}
