import { describe, expect, it } from "vitest";
import {
  DECISION_EXAMPLES,
  examplesForRecommendation,
} from "./decision-examples";
import { recommend } from "./recommend";
import {
  riskRegisterToCsv,
  riskRegisterToMarkdown,
} from "./risk-export";
import type { RiskItem } from "@/types";

const sampleRisks: RiskItem[] = [
  {
    id: "RSK-001",
    title: 'Gap, "quoted"',
    severity: "high",
    status: "open",
    mitigation: "Investigate slice",
  },
];

describe("recommend policy", () => {
  it("never returns plain approve", () => {
    expect(
      recommend({ aucRoc: 0.9, ece: 0.01, riskFlagCount: 0 }),
    ).toBe("approve_with_conditions");
  });

  it("rejects weak ranking", () => {
    expect(
      recommend({ aucRoc: 0.6, ece: 0.01, riskFlagCount: 0 }),
    ).toBe("reject");
  });

  it("asks for more evidence on risk flags or high ECE", () => {
    expect(
      recommend({ aucRoc: 0.8, ece: 0.01, riskFlagCount: 1 }),
    ).toBe("needs_more_evidence");
    expect(
      recommend({ aucRoc: 0.8, ece: 0.09, riskFlagCount: 0 }),
    ).toBe("needs_more_evidence");
  });
});

describe("decision examples", () => {
  it("includes curated reject / evidence paths", () => {
    expect(DECISION_EXAMPLES.length).toBeGreaterThanOrEqual(4);
    expect(
      DECISION_EXAMPLES.every(
        (e) =>
          e.suggestedDecision === "reject" ||
          e.suggestedDecision === "needs_more_evidence",
      ),
    ).toBe(true);
  });

  it("surfaces weak ranking example for reject", () => {
    const picked = examplesForRecommendation("reject", {
      riskFlags: 0,
      ece: 0.02,
      auc: 0.55,
    });
    expect(picked.some((e) => e.id === "weak_ranking")).toBe(true);
    expect(picked.some((e) => e.id === "missing_docs")).toBe(true);
  });
});

describe("risk register export", () => {
  const meta = {
    caseId: "credit_default",
    modelName: "demo-credit_default-v0",
    threshold: 0.5,
  };

  it("builds CSV with escaped fields", () => {
    const csv = riskRegisterToCsv(sampleRisks, meta);
    expect(csv).toContain("case_id,model_name,threshold");
    expect(csv).toContain('"Gap, ""quoted"""');
    expect(csv).toContain("credit_default");
  });

  it("builds Markdown with human-review notice", () => {
    const md = riskRegisterToMarkdown(sampleRisks, meta);
    expect(md).toContain("Human review required");
    expect(md).toContain("RSK-001");
    expect(md).toContain("not a production control-plane");
  });
});
