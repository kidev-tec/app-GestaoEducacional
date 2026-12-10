#!/usr/bin/env node
/**
 * D-13 (Req 17) — Verifica licenses.json (license-checker) contra
 * config/licenses.allowlist.json. Licença fora da allowlist ou UNKNOWN = FALHA.
 * Suporta expressões SPDX (OR/AND/parênteses) e exceções por pacote
 * (justificadas no config — ex.: o próprio app, UNLICENSED/privado).
 * Uso: node scripts/verify-licenses.mjs (roda no job sbom-licenses após license-checker)
 */
import { existsSync, readFileSync } from "node:fs";

const LICENSES = "licenses.json";
const ALLOWLIST = new URL("../config/licenses.allowlist.json", import.meta.url);
const config = JSON.parse(readFileSync(ALLOWLIST, "utf8"));
const allow = new Set(config.allow);
const exceptions = new Map(Object.entries(config.packageExceptions || {}));

if (!existsSync(LICENSES)) {
  console.error(`FALHOU: ${LICENSES} ausente — rode license-checker antes (Req 14)`);
  process.exit(1);
}
const pkgs = JSON.parse(readFileSync(LICENSES, "utf8"));

/**
 * Avalia se uma expressão SPDX (identificadores, OR, AND, parênteses)
 * é aceitável: OR → toda alternativa deve ser permitida (choice subset);
 * AND → todos os operandos devem ser permitidos.
 */
function spdxAllowed(expr) {
  const s = String(expr).trim();
  if (!s || /^(UNKNOWN|\*)$/i.test(s)) return false;
  // tokenizar respeitando parênteses
  const tokens = s.match(/\(|\)|\bAND\b|\bOR\b|[^\s()]+/g) || [];
  // parser simples: expr := term (OR term)* ; term := factor (AND factor)*
  let i = 0;
  function parseOr() {
    let v = parseAnd();
    while (tokens[i] === "OR") {
      i++;
      v = v && parseAnd(); // choice: todas as alternativas devem ser permitidas
    }
    return v;
  }
  function parseAnd() {
    let v = parseFactor();
    while (tokens[i] === "AND") {
      i++;
      v = v && parseFactor(); // conjunção: todas devem ser permitidas
    }
    return v;
  }
  function parseFactor() {
    if (tokens[i] === "(") {
      i++;
      const v = parseOr();
      if (tokens[i] !== ")") throw new Error(`parêntese não fechado em '${expr}'`);
      i++;
      return v;
    }
    const tok = tokens[i++];
    if (!tok || tok === "AND" || tok === "OR" || tok === "(" || tok === ")") {
      throw new Error(`token inesperado '${tok}' em '${expr}'`);
    }
    return allow.has(tok);
  }
  return parseOr();
}

/** Exceções por pacote (chave "nome@versão" OU "nome"). */
function pkgException(name) {
  for (const [key, just] of exceptions) {
    const base = key.split("@")[0];
    if (name === key || name.split("@")[0] === base) return just;
  }
  return null;
}

const failures = [];
for (const [name, info] of Object.entries(pkgs)) {
  const lic = String(info.licenses || "").trim();
  if (!lic || /^UNKNOWN$/i.test(lic)) {
    failures.push(`${name}: licença ausente/UNKNOWN`);
    continue;
  }
  const exc = pkgException(name);
  if (exc) {
    console.log(`- ${name}: exceção justificada (${lic}) — ${exc}`);
    continue;
  }
  // normalização: license-checker pode emitir "MIT*" (multi-entry) e listas "A, B"
  const norm = lic
    .replace(/\*/g, "")
    .split(/,\s*/)
    .map((x) => x.trim())
    .filter(Boolean);
  const licExpr = norm.join(" OR ");
  try {
    if (!spdxAllowed(licExpr)) failures.push(`${name}: licença '${lic}' fora da allowlist`);
  } catch (err) {
    failures.push(`${name}: expressão SPDX inválida '${lic}' (${err.message})`);
  }
}
console.log(
  `verificadas ${Object.keys(pkgs).length} dependências contra allowlist (${[...allow].join(", ")}) + ${exceptions.size} exceção(ões) por pacote`,
);
if (failures.length > 0) {
  for (const f of failures) console.error(`✗ ${f}`);
  process.exit(1);
}
console.log("PASS: todas as licenças dentro da allowlist");
