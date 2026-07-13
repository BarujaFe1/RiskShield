import type { RiskItem } from "@/types";

export function riskRegisterToCsv(
  items: RiskItem[],
  meta: { caseId: string; modelName: string; threshold: number },
): string {
  const header = ["case_id", "model_name", "threshold", "id", "title", "severity", "status", "mitigation"];
  const lines = [header.join(",")];
  for (const r of items) {
    lines.push(
      [
        meta.caseId,
        meta.modelName,
        String(meta.threshold),
        r.id,
        csvEscape(r.title),
        r.severity,
        r.status,
        csvEscape(r.mitigation),
      ].join(","),
    );
  }
  return lines.join("\n") + "\n";
}

export function riskRegisterToMarkdown(
  items: RiskItem[],
  meta: { caseId: string; modelName: string; threshold: number },
): string {
  const rows = items
    .map(
      (r) =>
        `| ${r.id} | ${r.title.replace(/\|/g, "/")} | ${r.severity} | ${r.status} | ${r.mitigation.replace(/\|/g, "/")} |`,
    )
    .join("\n");
  return `# Risk register export

- **Case:** ${meta.caseId}
- **Model:** ${meta.modelName}
- **Threshold:** ${meta.threshold}
- **Human review required:** YES
- **Notice:** Synthetic lab export — not a production control-plane artifact.

| ID | Title | Severity | Status | Mitigation |
|---|---|---|---|---|
${rows}
`;
}

function csvEscape(value: string): string {
  if (/[",\n]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

export function downloadTextFile(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
