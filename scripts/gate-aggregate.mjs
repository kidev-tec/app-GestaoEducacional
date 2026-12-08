#!/usr/bin/env node
import { execFileSync } from "node:child_process";
/**
 * D-14 — Gate agregador: cada job de config/ci-jobs.json (lane em uso)
 * deve ter exatamente um result com status 'pass'. Faltou/falhou = FALHA
 * (generaliza Req 14: relatório obrigatório ausente = falha).
 * Uso: node scripts/gate-aggregate.mjs [pr|nightly|release]
 */
import { appendFileSync, readdirSync, readFileSync, writeFileSync } from "node:fs";

const lane = process.argv[2] || "pr";
const rawJobs = JSON.parse(readFileSync(new URL("../config/ci-jobs.json", import.meta.url), "utf8"))[lane];
// o próprio job agregador não pode exigir result de si mesmo (não existe antes de rodar)
const jobs = rawJobs.filter((j) => j !== "quality-gate");
if (!Array.isArray(jobs) || jobs.length === 0) {
  console.error(`FALHOU: lane '${lane}' sem jobs em config/ci-jobs.json`);
  process.exit(1);
}

const results = {};
for (const f of readdirSync("results")) {
  if (!f.endsWith(".json") || f === "gate-summary.json") continue;
  const r = JSON.parse(readFileSync(`results/${f}`, "utf8"));
  results[r.job] ??= [];
  results[r.job].push(r);
}

const failures = [];
for (const job of jobs) {
  const rs = results[job];
  if (!rs || rs.length === 0) {
    failures.push(`${job}: result ausente (Req 14 — obrigatório)`);
    continue;
  }
  if (rs.length > 1) failures.push(`${job}: ${rs.length} results duplicados`);
  if (!rs.some((r) => r.status === "pass")) failures.push(`${job}: status=${rs.map((r) => r.status).join(",")}`);
}

const sha = process.env.GITHUB_SHA || execFileSync("git", ["rev-parse", "HEAD"]).toString().trim();
const summary = {
  schemaVersion: 1,
  repo: "kidev-tec/app-GestaoEducacional",
  lane,
  sha,
  runId: process.env.GITHUB_RUN_ID || "local",
  runUrl: process.env.GITHUB_RUN_URL || "local",
  status: failures.length === 0 ? "pass" : "fail",
  jobs: jobs.map((job) => ({ job, status: (results[job] ?? []).map((r) => r.status).join(",") || "missing" })),
  failures,
  generatedAt: new Date().toISOString(),
};
writeFileSync("results/gate-summary.json", `${JSON.stringify(summary, null, 2)}\n`);
console.log(JSON.stringify(summary, null, 2));

const table = jobs.map((j) => `| ${j} | ${summary.jobs.find((x) => x.job === j)?.status || "missing"} |`).join("\n");
if (process.env.GITHUB_STEP_SUMMARY) {
  appendFileSync(
    process.env.GITHUB_STEP_SUMMARY,
    `## quality-gate (${lane})\n\n| job | status |\n|---|---|\n${table}\n\n**status: ${summary.status}**\n`,
  );
}
if (failures.length > 0) process.exit(1);
