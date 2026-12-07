// Run Jest in every TypeScript package and print only what failed, plus one count line per package.
// Usage: node scripts/test-quiet.mjs [package ...], for example `pnpm tq engine`. Exits 1 if any package fails.
// Every package runs even when an earlier one fails, unlike `pnpm -r test`, which stops at the first failure.
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const ROOT = join(import.meta.dirname, "..");
/** Workspace packages whose `test` script runs Jest. */
const PACKAGES = ["app", "engine", "schema", "qa"].filter((name) => {
  try {
    return /\bjest\b/.test(JSON.parse(readFileSync(join(ROOT, name, "package.json"), "utf8")).scripts?.test ?? "");
  } catch {
    return false;
  }
});
const MAX_MESSAGE_LINES = 12;

/** Keep the assertion text and the first stack line inside a test file; drop the rest of the stack. */
function trimMessage(message) {
  const lines = message.split("\n");
  const firstTestFrame = lines.findIndex((line) => /^\s+at .*\.test\.tsx?:\d+/.test(line));
  return lines
    .filter((line, index) => !/^\s+at /.test(line) || index === firstTestFrame)
    .slice(0, MAX_MESSAGE_LINES)
    .join("\n")
    .trim();
}

function runPackage(name) {
  const cwd = join(ROOT, name);
  const run = spawnSync("pnpm", ["exec", "jest", "--silent", "--json"], {
    cwd,
    encoding: "utf8",
    maxBuffer: 64 * 1024 * 1024,
    shell: process.platform === "win32",
  });
  let report;
  try {
    report = JSON.parse(run.stdout ?? "");
  } catch {
    const output = `${run.stderr ?? ""}${run.stdout ?? ""}${run.error?.message ?? ""}`.trim();
    console.log(`${name}: Jest did not finish\n${output.split("\n").slice(-20).join("\n")}`);
    return false;
  }
  for (const file of report.testResults) {
    const where = file.name.replace(`${cwd}/`, `${name}/`).replace(`${cwd}\\`, `${name}\\`);
    const failed = file.assertionResults.filter((test) => test.status === "failed");
    if (file.status === "failed" && failed.length === 0) console.log(`FAIL ${where}\n${trimMessage(file.message)}`);
    for (const test of failed)
      console.log(`FAIL ${where} > ${test.fullName}\n${trimMessage(test.failureMessages.join("\n"))}`);
  }
  console.log(`${name}: ${report.numFailedTests} failed, ${report.numPassedTests} passed`);
  return report.success;
}

const chosen = process.argv.slice(2);
const results = (chosen.length > 0 ? chosen : PACKAGES).map(runPackage);
process.exit(results.every(Boolean) ? 0 : 1);
