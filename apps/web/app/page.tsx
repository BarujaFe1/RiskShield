"use client";

import { useEffect, useState, useTransition } from "react";
import { ThresholdChart } from "@/components/ThresholdChart";
import {
  fetchCases,
  fetchDemo,
  fetchModelCard,
  getApiUrl,
  runEvaluate,
  submitApproval,
} from "@/lib/api";
import type {
  ApprovalResponse,
  DemoSummary,
  EvaluateResponse,
  ModelCardResponse,
  ScoreCase,
  ScoreCaseId,
} from "@/types";

export default function HomePage() {
  const [cases, setCases] = useState<ScoreCase[]>([]);
  const [caseId, setCaseId] = useState<ScoreCaseId>("credit_default");
  const [demo, setDemo] = useState<DemoSummary | null>(null);
  const [evalRes, setEvalRes] = useState<EvaluateResponse | null>(null);
  const [card, setCard] = useState<ModelCardResponse | null>(null);
  const [approval, setApproval] = useState<ApprovalResponse | null>(null);
  const [threshold, setThreshold] = useState(0.5);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function loadCase(nextCase: ScoreCaseId, nextThreshold = 0.5) {
    setCaseId(nextCase);
    setThreshold(nextThreshold);
    setApproval(null);
    startTransition(async () => {
      try {
        setError(null);
        const [d, e, c] = await Promise.all([
          fetchDemo(nextCase),
          runEvaluate(nextCase, nextThreshold),
          fetchModelCard(nextCase),
        ]);
        setDemo(d);
        setEvalRes(e);
        setCard(c);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load RiskShield API");
      }
    });
  }

  useEffect(() => {
    startTransition(async () => {
      try {
        const listed = await fetchCases();
        setCases(listed);
        loadCase("credit_default", 0.5);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load RiskShield API");
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function refresh(next: number) {
    setThreshold(next);
    startTransition(async () => {
      try {
        setError(null);
        const e = await runEvaluate(caseId, next);
        setEvalRes(e);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Evaluate failed");
      }
    });
  }

  function decide() {
    if (!evalRes) return;
    startTransition(async () => {
      try {
        setError(null);
        const a = await submitApproval({
          case_id: caseId,
          decision: evalRes.recommendation,
          reviewer: "portfolio-reviewer",
          conditions: [
            "Document threshold with human business owner",
            "Re-check subgroup flags before any pilot discussion",
            "Do not enable automated credit/risk actions",
          ],
          residual_risk_notes:
            "Synthetic demo — human review mandatory; never automate real credit/risk decisions",
        });
        setApproval(a);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Approval failed");
      }
    });
  }

  const m = evalRes?.global_metrics;

  return (
    <main>
      <section className="hero">
        <p className="muted">
          Live demo · human review board · thresholds · subgroups · approval
        </p>
        <h1 className="brand">RiskShield</h1>
        <p className="lede">
          MVP lab de revisão humana para sistemas de score: thresholds,
          desempenho por subgrupo, explicabilidade, risk register e workflow de
          aprovação. Boa métrica média não basta — e nenhuma decisão de crédito
          ou risco real é automatizada aqui.
        </p>
        <div className="notice">
          <strong>Responsible Model Review Notice:</strong> este Live Demo usa
          scores sintéticos. A revisão humana é obrigatória. O RiskShield{" "}
          <strong>não automatiza</strong> crédito, lending nem ações de risco
          sobre pessoas reais.
        </div>
        <p className="muted" style={{ fontSize: "0.85rem" }}>
          API: <code>{getApiUrl()}</code> ·{" "}
          <a href="https://github.com/BarujaFe1/RiskShield" target="_blank" rel="noreferrer">
            GitHub
          </a>{" "}
          ·{" "}
          <a href="https://barujafe.vercel.app/" target="_blank" rel="noreferrer">
            Portfolio
          </a>
        </p>
      </section>

      {error ? (
        <div className="notice">
          API indisponível ({error}). Suba o backend ou confira{" "}
          <code>NEXT_PUBLIC_API_URL</code>.
        </div>
      ) : null}

      <section className="panel">
        <h2>Demo scores (1–2 cases)</h2>
        <div className="grid">
          {(cases.length
            ? cases
            : [
                {
                  id: "credit_default" as ScoreCaseId,
                  name: "Credit Default Score (synthetic)",
                  short_label: "Credit default",
                  description: "Synthetic credit-default score review.",
                  intended_use: "",
                },
                {
                  id: "churn_risk" as ScoreCaseId,
                  name: "Customer Churn Risk Score (synthetic)",
                  short_label: "Churn risk",
                  description: "Synthetic churn-risk score review.",
                  intended_use: "",
                },
              ]
          ).map((c) => (
            <button
              key={c.id}
              type="button"
              className={caseId === c.id ? "case active" : "case"}
              disabled={pending}
              onClick={() => loadCase(c.id, 0.5)}
              style={{
                textAlign: "left",
                background:
                  caseId === c.id
                    ? "linear-gradient(180deg, rgba(212,160,23,0.22), rgba(18,28,46,0.9))"
                    : undefined,
              }}
            >
              <strong>{c.short_label}</strong>
              <span className="muted" style={{ display: "block", marginTop: "0.35rem" }}>
                {c.description}
              </span>
            </button>
          ))}
        </div>
      </section>

      <section className="panel">
        <h2>Demo dataset</h2>
        <div className="grid">
          <div className="kpi">
            <span>Case</span>
            <strong style={{ fontSize: "0.95rem" }}>{demo?.short_label ?? "—"}</strong>
          </div>
          <div className="kpi">
            <span>Rows</span>
            <strong>{demo?.rows ?? "—"}</strong>
          </div>
          <div className="kpi">
            <span>Outcome rate</span>
            <strong>
              {demo ? `${(demo.outcome_rate * 100).toFixed(1)}%` : "—"}
            </strong>
          </div>
          <div className="kpi">
            <span>Human review</span>
            <strong>Required</strong>
          </div>
        </div>
        <p className="muted" style={{ marginTop: "0.85rem" }}>
          {demo?.notice}
        </p>
      </section>

      <section className="panel">
        <h2>Performance scorecard</h2>
        <div className="controls">
          <label>
            Threshold
            <input
              type="number"
              min={0.1}
              max={0.9}
              step={0.05}
              value={threshold}
              onChange={(e) => refresh(Number(e.target.value))}
              disabled={pending}
            />
          </label>
          <button type="button" disabled={pending} onClick={() => refresh(threshold)}>
            {pending ? "Running…" : "Re-evaluate"}
          </button>
        </div>
        <div className="grid">
          <div className="kpi">
            <span>AUC-ROC</span>
            <strong>{m ? m.auc_roc.toFixed(3) : "—"}</strong>
          </div>
          <div className="kpi">
            <span>Precision</span>
            <strong>{m ? m.precision.toFixed(3) : "—"}</strong>
          </div>
          <div className="kpi">
            <span>Recall</span>
            <strong>{m ? m.recall.toFixed(3) : "—"}</strong>
          </div>
          <div className="kpi">
            <span>F1</span>
            <strong>{m ? m.f1.toFixed(3) : "—"}</strong>
          </div>
          <div className="kpi">
            <span>Brier</span>
            <strong>{m ? m.brier.toFixed(3) : "—"}</strong>
          </div>
          <div className="kpi">
            <span>ECE</span>
            <strong>{m ? m.ece.toFixed(3) : "—"}</strong>
          </div>
        </div>
      </section>

      <section className="panel">
        <h2>Threshold explorer</h2>
        {evalRes ? <ThresholdChart points={evalRes.threshold_curve} /> : null}
      </section>

      <section className="panel">
        <h2>Subgroup performance grid</h2>
        <table>
          <thead>
            <tr>
              <th>Group</th>
              <th>N</th>
              <th>Recall</th>
              <th>Precision</th>
              <th>F1</th>
              <th>AUC</th>
              <th>Flag</th>
            </tr>
          </thead>
          <tbody>
            {(evalRes?.subgroups ?? []).map((s) => (
              <tr key={s.group}>
                <td>{s.group}</td>
                <td>{s.n}</td>
                <td>{s.recall.toFixed(3)}</td>
                <td>{s.precision.toFixed(3)}</td>
                <td>{s.f1.toFixed(3)}</td>
                <td>{s.auc_roc.toFixed(3)}</td>
                <td>
                  <span className={`flag ${s.flag}`}>{s.flag}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="panel">
        <h2>Explainability panel</h2>
        <table>
          <thead>
            <tr>
              <th>Feature</th>
              <th>Importance</th>
              <th>Direction</th>
            </tr>
          </thead>
          <tbody>
            {(evalRes?.feature_importance ?? []).map((f) => (
              <tr key={f.feature}>
                <td>{f.feature}</td>
                <td>{f.importance.toFixed(4)}</td>
                <td>{f.direction}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="muted" style={{ marginTop: "0.75rem" }}>
          MVP uses transparent correlation importance. Optional SHAP can be added later.
        </p>
      </section>

      <section className="panel">
        <h2>Risk register</h2>
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Title</th>
              <th>Severity</th>
              <th>Status</th>
              <th>Mitigation</th>
            </tr>
          </thead>
          <tbody>
            {(evalRes?.risk_register ?? []).map((r) => (
              <tr key={r.id}>
                <td>{r.id}</td>
                <td>{r.title}</td>
                <td>{r.severity}</td>
                <td>{r.status}</td>
                <td>{r.mitigation}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="panel">
        <h2>Model card</h2>
        <div className="grid">
          <div className="kpi">
            <span>Owner</span>
            <strong style={{ fontSize: "0.95rem" }}>{card?.owner ?? "—"}</strong>
          </div>
          <div className="kpi">
            <span>Performance</span>
            <strong style={{ fontSize: "0.95rem" }}>
              {card?.performance_summary ?? "—"}
            </strong>
          </div>
        </div>
        <p className="muted" style={{ marginTop: "0.85rem" }}>
          {card?.intended_use}
        </p>
        <div className="pre" style={{ marginTop: "1rem" }}>
          {card?.markdown ?? "Loading model card…"}
        </div>
      </section>

      <section className="panel">
        <h2>Approval workflow (human only)</h2>
        <p className="muted">
          Recommendation: <strong>{evalRes?.recommendation ?? "—"}</strong> · Human
          review required: <strong>YES</strong>
        </p>
        <ul className="clean">
          {(evalRes?.readiness_checklist ?? []).map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
        <div className="controls" style={{ marginTop: "1rem" }}>
          <button type="button" disabled={pending || !evalRes} onClick={decide}>
            Record human board decision
          </button>
        </div>
        {approval ? (
          <div className="notice" style={{ marginTop: "1rem" }}>
            <span className="light">
              <span className={`dot ${approval.traffic_light}`} />
              {approval.traffic_light.toUpperCase()} · {approval.audit_id}
            </span>
            <div style={{ marginTop: "0.5rem" }}>{approval.message}</div>
          </div>
        ) : null}
        <div className="notice" style={{ marginTop: "1rem" }}>
          {evalRes?.disclaimer}
        </div>
      </section>
    </main>
  );
}
