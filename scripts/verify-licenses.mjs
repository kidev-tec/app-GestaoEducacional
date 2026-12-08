#!/usr/bin/env node
/**
 * D-13 (Req 17) — Verifica licenses.json (license-checker) contra
 * config/licenses.allowlist.json. Licença fora da allowlist ou UNKNOWN = FALHA.
 * Uso: node scripts/verify-licenses.mjs (roda no job sbom-licenses após license-checker)
 */
import { existsSync, readFileSync } from "node:fs";

const LICENSES = "licenses.json";
const ALLOWLIST = new URL("../config/licenses.allowlist.json", import.meta.url);
const allow = JSON.parse(readFileSync(ALLOWLIST, "utf8")).allow;

if (!existsSync(LICENSES)) {
  console.error(`FALHOU: ${LICENSES} ausente — rode license-checker antes (Req 14)`);
  process.exit(1);
}
const pkgs = JSON.parse(readFileSync(LICENSES, "utf8"));

const failures = [];
for (const [name, info] of Object.entries(pkgs)) {
  const lics = String(info.licenses || "")
    .split(/[,;]\s*/)
    .filter(Boolean)
    .map((l) => l.trim());
  for (const lic of lics) {
    if (!allow.includes(lic)) failures.push(`${name}: licença '${lic}' fora da allowlist`);
  }
  if (lics.length === 0) failures.push(`${name}: licença ausente/UNKNOWN`);
}
console.log(`verificadas ${Object.keys(pkgs).length} dependências contra allowlist (${allow.join(", ")})`);
if (failures.length > 0) {
  for (const f of failures) console.error(`✗ ${f}`);
  process.exit(1);
}
console.log("PASS: todas as licenças dentro da allowlist");
