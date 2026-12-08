#!/usr/bin/env node
/**
 * D-4 — Valida que todo `uses:` nos workflows casa com .github/ACTIONS.lock.json
 * (SHA 40-hex imutável). Divergência ou tag sem lock = FALHA.
 * Uso: node scripts/verify-action-pins.mjs
 */
import { existsSync, readdirSync, readFileSync } from "node:fs";

const LOCK_FILE = new URL("../.github/ACTIONS.lock.json", import.meta.url);
if (!existsSync(LOCK_FILE)) {
  console.error("FALHOU: .github/ACTIONS.lock.json ausente");
  process.exit(1);
}
const lock = JSON.parse(readFileSync(LOCK_FILE, "utf8"));
const byAction = new Map(lock.map((e) => [e.action, e]));

const wfDir = new URL("../.github/workflows/", import.meta.url);
// TRANSITÓRIO (T9 do PLAN): gates.yml permanece até a paridade dos jobs novos
// ser comprovada por runs verdes; é removido em commit separado. Depois disso
// esta exclusão morre junto com o arquivo (não é allowlist permanente).
const SKIP_FILES = new Set(["gates.yml"]);
const problems = [];
const uses = [];
for (const f of readdirSync(wfDir)) {
  if (!f.endsWith(".yml") && !f.endsWith(".yaml")) continue;
  if (SKIP_FILES.has(f)) continue;
  const text = readFileSync(`${wfDir.pathname}${f}`, "utf8");
  for (const m of text.matchAll(/uses:\s*([^\s]+)\s*(?:#\s*(.+))?/g)) {
    const ref = m[1].trim();
    if (ref.startsWith("docker://") || ref.startsWith("./")) continue;
    uses.push(`${f}: ${ref}`);
    const at = ref.lastIndexOf("@");
    if (at === -1) {
      problems.push(`${f}: '${ref}' sem @ref`);
      continue;
    }
    const action = ref.slice(0, at);
    const sha = ref.slice(at + 1);
    if (!/^[0-9a-f]{40}$/.test(sha)) {
      problems.push(`${f}: '${ref}' NÃO está pinado por SHA (D-4)`);
      continue;
    }
    const entry = byAction.get(action);
    if (!entry) {
      problems.push(`${f}: action '${action}' ausente no ACTIONS.lock.json`);
      continue;
    }
    if (entry.sha !== sha) problems.push(`${f}: '${ref}' diverge do lock (${entry.ref} = ${entry.sha})`);
  }
}
console.log(
  `verificadas ${uses.length} referências uses: em ${readdirSync(wfDir).filter((f) => f.endsWith(".yml")).length} workflow(s)`,
);
for (const u of uses) console.log(`  ${u}`);
if (problems.length > 0) {
  for (const p of problems) console.error(`✗ ${p}`);
  process.exit(1);
}
console.log("PASS: todas as actions pinadas por SHA conforme ACTIONS.lock.json");
