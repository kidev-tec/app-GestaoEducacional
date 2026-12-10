#!/usr/bin/env node
/**
 * D-10 (Req 13/14) — Verifica presença e integridade dos relatórios de
 * cobertura 100×4 por workspace. Arquivo ausente = FALHA (Req 14).
 * Uso: node scripts/verify-coverage-reports.mjs  (após `npm test` na raiz)
 */
import { existsSync, readFileSync } from "node:fs";

const WORKSPACES = ["apps/desktop"];

const failures = [];
for (const ws of WORKSPACES) {
  const file = `${ws}/coverage/coverage-summary.json`;
  if (!existsSync(file)) {
    failures.push(`${file}: AUSENTE — relatório obrigatório (Req 14)`);
    continue;
  }
  let summary;
  try {
    summary = JSON.parse(readFileSync(file, "utf8"));
  } catch (e) {
    failures.push(`${file}: parse falhou: ${e.message}`);
    continue;
  }
  const total = summary?.total;
  for (const metric of ["statements", "branches", "functions", "lines"]) {
    const pct = Number(total?.[metric]?.pct);
    if (!Number.isFinite(pct) || pct < 100) {
      failures.push(`${file}: ${metric} = ${pct ?? "indefinido"} (< 100)`);
    }
  }
  console.log(
    `${file}: statements/branches/functions/lines = ${["statements", "branches", "functions", "lines"].map((m) => total?.[m]?.pct).join("/")}`,
  );
}
if (failures.length > 0) {
  for (const f of failures) console.error(`✗ ${f}`);
  process.exit(1);
}
console.log("PASS: cobertura 100×4 comprovada por relatório em todos os workspaces");
