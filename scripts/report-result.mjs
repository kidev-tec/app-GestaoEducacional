#!/usr/bin/env node
import { execSync } from "node:child_process";
/**
 * D-14 — Emite results/<job-id>.json com evidência vinculada ao SHA (D-15).
 * Uso: node scripts/report-result.mjs <job-id> [status=pass]
 * Lê GITHUB_SHA/GITHUB_RUN_ID/GITHUB_RUN_URL/GITHUB_REF do env (CI);
 * local: sha do HEAD.
 */
import { mkdirSync, writeFileSync } from "node:fs";

const [job, status = process.env.RESULT_STATUS || "pass"] = process.argv.slice(2);
if (!job) {
  console.error("uso: node scripts/report-result.mjs <job-id> [status]");
  process.exit(2);
}
const sha = process.env.GITHUB_SHA || execSync("git rev-parse HEAD").toString().trim();
const runId = process.env.GITHUB_RUN_ID || "local";
const runUrl = process.env.GITHUB_RUN_URL || `https://github.com/kidev-tec/app-GestaoEducacional/actions/runs/${runId}`;
const ref = process.env.GITHUB_REF || execSync("git rev-parse --abbrev-ref HEAD").toString().trim();

const result = {
  schemaVersion: 1,
  repo: "kidev-tec/app-GestaoEducacional",
  job,
  sha,
  ref,
  runId,
  runUrl,
  status,
  generatedAt: new Date().toISOString(),
};
mkdirSync("results", { recursive: true });
writeFileSync(`results/${job}.json`, `${JSON.stringify(result, null, 2)}\n`);
console.log(JSON.stringify(result));
if (status !== "pass") process.exit(1);
