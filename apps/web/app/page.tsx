"use client";

import { useEffect, useState, useTransition } from "react";
import { ThresholdChart } from "@/components/ThresholdChart";
import { fetchDemo, fetchModelCard, runEvaluate, submitApproval } from "@/lib/api";
import type {
  ApprovalResponse,
  DemoSummary,
  EvaluateResponse,
  ModelCardResponse,
} from "@/types";

export default function HomePage() {
  const [demo, setDemo] = useState<DemoSummary | null>(null);
  const [evalRes, setEvalRes] = useState<EvaluateResponse | null>(null);
  const [card, setCard] = useState<ModelCardResponse | null>(null);
  const [approval, setApproval] = useState<ApprovalResponse | null>(null);
  const [threshold, setThreshold] = useState(0.5);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    startTransition(async () => {
      try {
        const [d, e, c] = await Promise.all([
          fetchDemo(),
          runEvaluate(0.5),
          fetchModelCard(),
        ]);
        setDemo(d);
        setEvalRes(e);
        setCard(c);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load RiskShield API");
      }
    });
  }, []);

  function refresh(next: number) {
    setThreshold(next);
    startTransition(async () => {
      try {
        setError(null);
        const e = await runEvaluate(next);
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
          decision: evalRes.recommendation,
          reviewer: "portfolio-reviewer",
          conditions: [
            "Document threshold with business owner",
            "Re-check subgroup flags before pilot",
          ],
          residual_risk_notes: "Synthetic demo — portfolio simulation only",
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
        <p className="muted">Model review board · thresholds · subgroups · approval</p>
        <h1 className="brand">RiskShield</h1>
        <p className="lede">
          Board de revisão para modelos analíticos e sistemas de score: documenta
          objetivo, dados, limitações, thresholds, desempenho, fairness,
          explicabilidade e aprovação — porque boa métrica média não basta.
        </p>
      </section>

      {error ? (
        <div className="notice">
          API indisponível ({error}). Suba o backend em <code>apps/api</code> na
          porta 8000.
        </div>
      ) : null}

      <section className="panel">
        <h2>Demo dataset</h2>
        <div className="grid">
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
            <span>Segments</span>
            <strong>{demo?.segments.length ?? "—"}</strong>
          </div>
          <div className="kpi">
            <span>Regions</span>
            <strong>{demo?.regions.length ?? "—"}</strong>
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
        <h2>Approval workflow</h2>
        <p className="muted">
          Recommendation: <strong>{evalRes?.recommendation ?? "—"}</strong>
        </p>
        <ul className="clean">
          {(evalRes?.readiness_checklist ?? []).map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
        <div className="controls" style={{ marginTop: "1rem" }}>
          <button type="button" disabled={pending || !evalRes} onClick={decide}>
            Record board decision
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
