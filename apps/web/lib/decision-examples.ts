/**
 * Curated board decision examples for interview demos.
 * These illustrate reject / needs_more_evidence paths — not production policy.
 */

export type DecisionExampleId =
  | "weak_ranking"
  | "subgroup_gap"
  | "calibration_gap"
  | "missing_docs";

export type DecisionExample = {
  id: DecisionExampleId;
  title: string;
  titlePt: string;
  trigger: string;
  triggerPt: string;
  suggestedDecision: "reject" | "needs_more_evidence";
  rationale: string;
  rationalePt: string;
  evidenceChecklist: string[];
  evidenceChecklistPt: string[];
  notAClaim: string;
  notAClaimPt: string;
};

export const DECISION_EXAMPLES: DecisionExample[] = [
  {
    id: "weak_ranking",
    title: "Reject — weak ranking quality",
    titlePt: "Rejeitar — ranking fraco",
    trigger: "AUC-ROC below the lab floor (0.65) at the reviewed threshold.",
    triggerPt: "AUC-ROC abaixo do piso do lab (0.65) no threshold revisado.",
    suggestedDecision: "reject",
    rationale:
      "If the score barely ranks better than chance, a pilot discussion is premature. Fix the signal before debating operating points.",
    rationalePt:
      "Se o score quase não ranqueia melhor que o acaso, discutir piloto é prematuro. Corrija o sinal antes do ponto de operação.",
    evidenceChecklist: [
      "AUC and PR-AUC on a holdout-like synthetic split",
      "Baseline comparison (e.g. majority / simple rules)",
      "Documented intended use still unmet",
    ],
    evidenceChecklistPt: [
      "AUC e PR-AUC em split sintético estilo holdout",
      "Comparação com baseline (maioria / regras simples)",
      "Uso pretendido ainda não atendido",
    ],
    notAClaim: "Not a regulatory ban — a lab refusal to green-light a weak score.",
    notAClaimPt: "Não é banimento regulatório — é recusa do lab em liberar um score fraco.",
  },
  {
    id: "subgroup_gap",
    title: "Needs more evidence — subgroup recall gap",
    titlePt: "Precisa de mais evidência — gap de recall por subgrupo",
    trigger: "One or more subgroups flagged `risk` (recall gap ≥ 0.15 vs global).",
    triggerPt: "Um ou mais subgrupos com flag `risk` (gap de recall ≥ 0.15 vs global).",
    suggestedDecision: "needs_more_evidence",
    rationale:
      "Average metrics can hide uneven error rates. Investigate sample size, label noise and feature shift before any conditional approval.",
    rationalePt:
      "Métricas médias escondem erros desiguais. Investigue amostra, ruído de rótulo e shift de features antes de qualquer aprovação condicional.",
    evidenceChecklist: [
      "Subgroup N and confidence intervals",
      "Error analysis on flagged slices",
      "Owner named for residual disparity risk",
    ],
    evidenceChecklistPt: [
      "N por subgrupo e intervalos de confiança",
      "Análise de erro nos slices sinalizados",
      "Dono nomeado para risco residual de disparidade",
    ],
    notAClaim:
      "Subgroup flags are diagnostics — not a legal bias determination or fairness certificate.",
    notAClaimPt:
      "Flags de subgrupo são diagnósticos — não são determinação legal de bias nem certificado de fairness.",
  },
  {
    id: "calibration_gap",
    title: "Needs more evidence — calibration concern",
    titlePt: "Precisa de mais evidência — preocupação de calibração",
    trigger: "Expected Calibration Error (ECE) above the lab watch band (0.08).",
    triggerPt: "ECE acima da faixa de atenção do lab (0.08).",
    suggestedDecision: "needs_more_evidence",
    rationale:
      "Poor calibration makes threshold choices fragile. Ask for reliability diagrams / recalibration before treating scores as probabilities.",
    rationalePt:
      "Má calibração torna o threshold frágil. Peça diagrama de confiabilidade / recalibração antes de tratar scores como probabilidades.",
    evidenceChecklist: [
      "Reliability diagram or bin-wise ECE table",
      "Brier score trend across cohorts",
      "Explicit note if the score is ranking-only (not probabilistic)",
    ],
    evidenceChecklistPt: [
      "Diagrama de confiabilidade ou tabela ECE por bin",
      "Tendência do Brier entre cohorts",
      "Nota explícita se o score é só ranking (não probabilístico)",
    ],
    notAClaim: "ECE is a lab diagnostic, not a production monitoring SLA.",
    notAClaimPt: "ECE é diagnóstico de lab, não SLA de monitoramento em produção.",
  },
  {
    id: "missing_docs",
    title: "Reject / hold — documentation incomplete",
    titlePt: "Rejeitar / aguardar — documentação incompleta",
    trigger: "Intended use, prohibited use or residual-risk owner missing from the model card.",
    triggerPt: "Uso pretendido, uso proibido ou dono do risco residual ausente no model card.",
    suggestedDecision: "needs_more_evidence",
    rationale:
      "A score without boundaries is an operational hazard. Governance paperwork is part of the evidence pack.",
    rationalePt:
      "Score sem limites é risco operacional. Documentação de governança faz parte do pacote de evidências.",
    evidenceChecklist: [
      "Completed model card sections",
      "Named human approver",
      "Kill-switch / rollback owner (even if simulated in this lab)",
    ],
    evidenceChecklistPt: [
      "Seções do model card preenchidas",
      "Aprovador humano nomeado",
      "Dono de kill-switch / rollback (mesmo que simulado neste lab)",
    ],
    notAClaim: "This lab simulates documentation gates — it is not a GRC platform.",
    notAClaimPt: "Este lab simula gates de documentação — não é plataforma de GRC.",
  },
];

export function examplesForRecommendation(
  recommendation: "approve" | "approve_with_conditions" | "reject" | "needs_more_evidence",
  opts: { riskFlags: number; ece: number; auc: number },
): DecisionExample[] {
  const out: DecisionExample[] = [];
  if (opts.auc < 0.65 || recommendation === "reject") {
    out.push(DECISION_EXAMPLES[0]);
  }
  if (opts.riskFlags > 0 || recommendation === "needs_more_evidence") {
    out.push(DECISION_EXAMPLES[1]);
  }
  if (opts.ece > 0.08) {
    out.push(DECISION_EXAMPLES[2]);
  }
  // Always surface documentation example as teaching aid when not approving unconditionally
  if (recommendation !== "approve") {
    out.push(DECISION_EXAMPLES[3]);
  }
  // de-dupe by id
  const seen = new Set<string>();
  return out.filter((e) => {
    if (seen.has(e.id)) return false;
    seen.add(e.id);
    return true;
  });
}
