"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import { ThresholdChart } from "@/components/ThresholdChart";
import {
  fetchCases,
  fetchDemo,
  fetchModelCard,
  getApiUrl,
  runEvaluate,
  submitApproval,
} from "@/lib/api";
import {
  DECISION_EXAMPLES,
  examplesForRecommendation,
} from "@/lib/decision-examples";
import {
  downloadTextFile,
  riskRegisterToCsv,
  riskRegisterToMarkdown,
} from "@/lib/risk-export";
import type {
  ApprovalResponse,
  DemoSummary,
  EvaluateResponse,
  ModelCardResponse,
  ScoreCase,
  ScoreCaseId,
} from "@/types";

type HumanDecision = Exclude<EvaluateResponse["recommendation"], "approve">;

export default function HomePage() {
  const [cases, setCases] = useState<ScoreCase[]>([]);
  const [caseId, setCaseId] = useState<ScoreCaseId>("credit_default");
  const [demo, setDemo] = useState<DemoSummary | null>(null);
  const [evalRes, setEvalRes] = useState<EvaluateResponse | null>(null);
  const [card, setCard] = useState<ModelCardResponse | null>(null);
  const [approval, setApproval] = useState<ApprovalResponse | null>(null);
  const [threshold, setThreshold] = useState(0.5);
  const [decision, setDecision] = useState<HumanDecision>("approve_with_conditions");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const [booting, setBooting] = useState(true);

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
        setDecision(
          e.recommendation === "approve"
            ? "approve_with_conditions"
            : (e.recommendation as HumanDecision),
        );
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load RiskShield");
      } finally {
        setBooting(false);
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
        setBooting(false);
        setError(err instanceof Error ? err.message : "Failed to load RiskShield");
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
        setDecision(
          e.recommendation === "approve"
            ? "approve_with_conditions"
            : (e.recommendation as HumanDecision),
        );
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
          decision,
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

  function exportRiskRegister(format: "csv" | "md") {
    if (!evalRes) return;
    const meta = {
      caseId: evalRes.case_id,
      modelName: evalRes.model_name,
      threshold: evalRes.threshold,
    };
    if (format === "csv") {
      downloadTextFile(
        `risk-register-${evalRes.case_id}.csv`,
        riskRegisterToCsv(evalRes.risk_register, meta),
        "text/csv;charset=utf-8",
      );
      return;
    }
    downloadTextFile(
      `risk-register-${evalRes.case_id}.md`,
      riskRegisterToMarkdown(evalRes.risk_register, meta),
      "text/markdown;charset=utf-8",
    );
  }

  const m = evalRes?.global_metrics;
  const riskCount = evalRes?.subgroups.filter((s) => s.flag === "risk").length ?? 0;
  const decisionExamples = useMemo(() => {
    if (!evalRes || !m) {
      return DECISION_EXAMPLES.filter((e) =>
        ["subgroup_gap", "missing_docs"].includes(e.id),
      );
    }
    return examplesForRecommendation(evalRes.recommendation, {
      riskFlags: riskCount,
      ece: m.ece,
      auc: m.auc_roc,
    });
  }, [evalRes, m, riskCount]);

  return (
    <main>
      <a className="skip-link" href="#board">
        Skip to board
      </a>

      <header className="topbar" aria-label="Primary">
        <strong>RiskShield</strong>
        <nav className="topnav" aria-label="Sections">
          <a href="#cases">Scores</a>
          <a href="#scorecard">Scorecard</a>
          <a href="#subgroups">Subgroups</a>
          <a href="#risk-register">Risk register</a>
          <a href="#decision-examples">Decision examples</a>
          <a href="#limitations">Limitations</a>
          <a href="#approval">Approval</a>
        </nav>
      </header>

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
        <div className="notice" role="note">
          <strong>Responsible Model Review Notice:</strong> este Live Demo usa
          scores sintéticos. A revisão humana é obrigatória. O RiskShield{" "}
          <strong>não automatiza</strong> crédito, lending nem ações de risco
          sobre pessoas reais. Fairness é <strong>diagnóstico</strong>, não
          certificação. Explainability é <strong>correlacional</strong>, não
          causal / SHAP.
        </div>
        <p className="muted" style={{ fontSize: "0.85rem" }}>
          Engine: <code>{getApiUrl()}</code> ·{" "}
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
        <div className="notice" role="alert">
          Falha ao carregar ({error}). O board também funciona offline via engine
          client-side — confira o console ou rode a API local se quiser o backend.
        </div>
      ) : null}

      {booting && !evalRes ? (
        <section className="panel" aria-busy="true" aria-live="polite">
          <h2>Loading review board…</h2>
          <div className="skeleton-grid">
            <div className="skeleton" />
            <div className="skeleton" />
            <div className="skeleton" />
            <div className="skeleton" />
          </div>
          <p className="muted">Generating synthetic scores and evaluating metrics.</p>
        </section>
      ) : null}

      <div id="board">
        <section className="panel" id="cases">
          <h2>Demo scores (synthetic)</h2>
          <p className="muted" style={{ marginBottom: "0.85rem" }}>
            Escolha um dos 2 scores sintéticos. Nenhum usa dados pessoais reais.
            Cada caso existe para treinar o hábito de board — não para certificar
            um modelo de produção.
          </p>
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
                aria-pressed={caseId === c.id}
                onClick={() => loadCase(c.id, 0.5)}
              >
                <strong>{c.short_label}</strong>
                <span className="muted" style={{ display: "block", marginTop: "0.35rem" }}>
                  {c.description}
                </span>
              </button>
            ))}
          </div>
          <div className="notice" style={{ marginTop: "1rem" }} role="note">
            <strong>Methodological bounds:</strong> AUC/threshold are operating-point
            tools; subgroup flags are diagnostics; importance is correlation with the
            score. Reject / needs-more-evidence paths are first-class outcomes.
          </div>
        </section>

        <section className="panel">
          <h2>Demo dataset</h2>
          {!demo ? (
            <p className="muted">No dataset loaded yet.</p>
          ) : (
            <>
              <div className="grid">
                <div className="kpi">
                  <span>Case</span>
                  <strong style={{ fontSize: "0.95rem" }}>{demo.short_label}</strong>
                </div>
                <div className="kpi">
                  <span>Rows</span>
                  <strong>{demo.rows}</strong>
                </div>
                <div className="kpi">
                  <span>Outcome rate</span>
                  <strong>{`${(demo.outcome_rate * 100).toFixed(1)}%`}</strong>
                </div>
                <div className="kpi">
                  <span>Human review</span>
                  <strong>Required</strong>
                </div>
              </div>
              <p className="muted" style={{ marginTop: "0.85rem" }}>
                {demo.notice}
              </p>
            </>
          )}
        </section>

        <section className="panel" id="scorecard">
          <h2>Performance scorecard</h2>
          <div className="controls">
            <label htmlFor="threshold">
              Threshold
              <input
                id="threshold"
                type="number"
                min={0.1}
                max={0.9}
                step={0.05}
                value={threshold}
                onChange={(e) => refresh(Number(e.target.value))}
                disabled={pending || !evalRes}
              />
            </label>
            <button type="button" disabled={pending || !evalRes} onClick={() => refresh(threshold)}>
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
          <p className="muted" style={{ marginTop: "0.75rem" }}>
            Métricas dependem do threshold. AUC resume ranking; precision/recall/F1
            descrevem o ponto de operação escolhido por humanos. ECE é sinal de
            calibração — não SLA de produção.
          </p>
        </section>

        <section className="panel">
          <h2>Threshold explorer</h2>
          {evalRes ? (
            <ThresholdChart points={evalRes.threshold_curve} />
          ) : (
            <p className="muted">Curve unavailable until evaluation completes.</p>
          )}
        </section>

        <section className="panel" id="subgroups">
          <h2>Subgroup performance grid</h2>
          <p className="muted" style={{ marginBottom: "0.75rem" }}>
            Flags <code>ok</code> / <code>watch</code> / <code>risk</code> are{" "}
            <strong>diagnostic</strong> gaps vs global recall — not a legal bias
            verdict and not fairness certification. Risk flags open:{" "}
            <strong>{riskCount}</strong>.
          </p>
          <div className="table-wrap">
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
          </div>
          {!evalRes?.subgroups.length ? (
            <p className="muted">No subgroup rows yet.</p>
          ) : null}
        </section>

        <section className="panel">
          <h2>Explainability panel</h2>
          <p className="muted" style={{ marginBottom: "0.75rem" }}>
            MVP importance = absolute correlation with the score. This is{" "}
            <strong>not</strong> causal attribution and not SHAP.
          </p>
          <div className="table-wrap">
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
          </div>
        </section>

        <section className="panel" id="risk-register">
          <h2>Risk register</h2>
          <p className="muted" style={{ marginBottom: "0.75rem" }}>
            Lab artifact for board discussion. Export is for demos and handoffs —
            not a production control plane.
          </p>
          <div className="controls" style={{ marginBottom: "0.85rem" }}>
            <button
              type="button"
              disabled={!evalRes}
              onClick={() => exportRiskRegister("csv")}
            >
              Export CSV
            </button>
            <button
              type="button"
              disabled={!evalRes}
              onClick={() => exportRiskRegister("md")}
            >
              Export Markdown
            </button>
          </div>
          <div className="table-wrap">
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
          </div>
        </section>

        <section className="panel" id="decision-examples">
          <h2>Decision examples (reject / more evidence)</h2>
          <p className="muted" style={{ marginBottom: "0.85rem" }}>
            Exemplos curados para entrevista: aprovação sem evidência suficiente
            não é o único caminho. Estes casos ensinam o board a dizer{" "}
            <strong>reject</strong> ou <strong>needs more evidence</strong>.
          </p>
          <div className="example-grid">
            {decisionExamples.map((ex) => (
              <article key={ex.id} className="example-card">
                <h3>{ex.titlePt}</h3>
                <p className="muted">
                  <strong>Trigger:</strong> {ex.triggerPt}
                </p>
                <p>{ex.rationalePt}</p>
                <p className="muted" style={{ fontSize: "0.85rem" }}>
                  Suggested: <code>{ex.suggestedDecision}</code>
                </p>
                <ul className="clean">
                  {ex.evidenceChecklistPt.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
                <p className="muted" style={{ fontSize: "0.82rem", marginTop: "0.65rem" }}>
                  {ex.notAClaimPt}
                </p>
              </article>
            ))}
          </div>
        </section>

        <section className="panel" id="limitations">
          <h2>Limitations memo</h2>
          <div className="notice" role="note" style={{ marginBottom: "0.85rem" }}>
            <strong>Honest scope:</strong> lab / MVP de revisão humana. Não é
            plataforma enterprise de MRM, não certifica fairness e não substitui
            compliance.
          </div>
          <ul className="clean">
            {(evalRes?.limitations ?? [
              "Load a score case to see evaluation limitations.",
            ]).map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          {card ? (
            <>
              <h3 style={{ marginTop: "1rem", fontSize: "1rem" }}>Prohibited use</h3>
              <ul className="clean">
                {card.prohibited_use.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </>
          ) : null}
        </section>

        <section className="panel">
          <h2>Model card</h2>
          {card ? (
            <>
              <div className="grid">
                <div className="kpi">
                  <span>Owner</span>
                  <strong style={{ fontSize: "0.95rem" }}>{card.owner}</strong>
                </div>
                <div className="kpi">
                  <span>Performance</span>
                  <strong style={{ fontSize: "0.95rem" }}>{card.performance_summary}</strong>
                </div>
              </div>
              <p className="muted" style={{ marginTop: "0.85rem" }}>
                {card.intended_use}
              </p>
              <div className="pre" style={{ marginTop: "1rem" }}>
                {card.markdown}
              </div>
            </>
          ) : (
            <p className="muted">Model card will appear after evaluation.</p>
          )}
        </section>

        <section className="panel" id="approval">
          <h2>Approval workflow (human only)</h2>
          <p className="muted">
            Engine suggestion: <strong>{evalRes?.recommendation ?? "—"}</strong> ·
            Human review required: <strong>YES</strong>
          </p>
          <p className="muted">
            A suggestion is not a production gate. Choose a human board decision
            below. Plain “approve” is intentionally unavailable in this lab —
            including when metrics look strong.
          </p>
          <ul className="clean">
            {(evalRes?.readiness_checklist ?? []).map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          <div className="controls" style={{ marginTop: "1rem" }}>
            <label htmlFor="decision">
              Human decision
              <select
                id="decision"
                value={decision}
                disabled={pending || !evalRes}
                onChange={(e) => setDecision(e.target.value as HumanDecision)}
              >
                <option value="approve_with_conditions">Approve with conditions</option>
                <option value="needs_more_evidence">Needs more evidence</option>
                <option value="reject">Reject</option>
              </select>
            </label>
            <button type="button" disabled={pending || !evalRes} onClick={decide}>
              Record human board decision
            </button>
          </div>
          {approval ? (
            <div className="notice" style={{ marginTop: "1rem" }} role="status">
              <span className="light">
                <span className={`dot ${approval.traffic_light}`} />
                {approval.traffic_light.toUpperCase()} · {approval.audit_id}
              </span>
              <div style={{ marginTop: "0.5rem" }}>{approval.message}</div>
            </div>
          ) : null}
          <div className="notice" style={{ marginTop: "1rem" }}>
            {evalRes?.disclaimer ??
              "RiskShield does not authorize automated credit or risk decisions."}
          </div>
        </section>
      </div>
    </main>
  );
}
