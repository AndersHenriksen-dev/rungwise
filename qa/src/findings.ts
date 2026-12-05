import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";

/** How much a finding matters. `blocker` stops the core loop (lesson, sitting, unlocking, checkpoint). */
export type Severity = "blocker" | "bug" | "content" | "warning";

/** One problem the walk saw, with where it saw it. */
export type Finding = {
  readonly severity: Severity;
  readonly check: string;
  readonly where: string;
  readonly message: string;
};

const ORDER: readonly Severity[] = ["blocker", "bug", "content", "warning"];

/** Collects findings as the walk goes, dropping exact repeats. */
export class Findings {
  readonly #items: Finding[] = [];
  readonly #seen = new Set<string>();

  add(finding: Finding): void {
    const key = `${finding.check}|${finding.where}|${finding.message}`;
    if (this.#seen.has(key)) return;
    this.#seen.add(key);
    this.#items.push(finding);
    console.log(`[${finding.severity}] ${finding.check} @ ${finding.where}: ${finding.message}`);
  }

  get items(): readonly Finding[] {
    return this.#items;
  }

  count(severity: Severity): number {
    return this.#items.filter((item) => item.severity === severity).length;
  }
}

function markdown(findings: readonly Finding[], stats: Readonly<Record<string, number>>): string {
  const lines = ["# Web walk report", "", "| What | Count |", "|---|---|"];
  for (const [name, value] of Object.entries(stats)) lines.push(`| ${name} | ${value} |`);
  for (const severity of ORDER) {
    const group = findings.filter((finding) => finding.severity === severity);
    lines.push("", `## ${severity} (${group.length})`, "");
    for (const finding of group) lines.push(`- **${finding.check}** at \`${finding.where}\`: ${finding.message}`);
  }
  return `${lines.join("\n")}\n`;
}

/** Write `report.md` and `report.json` into the folder. */
export async function writeReport(
  folder: string,
  findings: readonly Finding[],
  stats: Readonly<Record<string, number>>,
): Promise<void> {
  await mkdir(folder, { recursive: true });
  await writeFile(join(folder, "report.json"), `${JSON.stringify({ stats, findings }, null, 2)}\n`);
  await writeFile(join(folder, "report.md"), markdown(findings, stats));
}
