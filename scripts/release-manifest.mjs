/**
 * G8 (RF-024) — Gera apps/desktop/release/release-manifest.json com
 * nome, bytes e SHA-256 de cada artefato. Uso:
 *   node scripts/release-manifest.mjs
 */
import { createHash } from "node:crypto";
import { readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";

/**
 * D-8/Req 10 — inputs do release registrados no manifest (Three Contracts:
 * "Do not consume mutable main for a release"). siteSha obrigatório.
 */
const pin = JSON.parse(readFileSync(new URL("../config/site-pin.json", import.meta.url), "utf8"));
const siteSha = process.env.RELEASE_SITE_SHA || pin.sha;
const siteRef = process.env.RELEASE_SITE_REF || pin.ref;
if (!/^[0-9a-f]{40}$/.test(siteSha)) {
  console.error(`ERRO: siteSha inválido (não 40-hex): ${siteSha}`);
  process.exit(1);
}

const RELEASE_DIR = new URL("../apps/desktop/release/", import.meta.url).pathname;
const ARTIFACT_EXTS = [".AppImage", ".deb", ".exe", ".dmg", ".snap", ".rpm"];
const EXCLUDE = ["release-manifest.json", "builder-debug.yml", "builder-effective-config.yaml"];

function readAll(file) {
  return readFileSync(file);
}

const entries = [];
for (const name of readdirSync(RELEASE_DIR)) {
  if (EXCLUDE.includes(name)) continue;
  if (!ARTIFACT_EXTS.some((ext) => name.endsWith(ext))) continue;
  const full = join(RELEASE_DIR, name);
  const st = statSync(full);
  entries.push({
    name,
    bytes: st.size,
    sha256: createHash("sha256").update(readAll(full)).digest("hex"),
  });
}

if (entries.length === 0) {
  console.error("ERRO: nenhum artefato em", RELEASE_DIR);
  process.exit(1);
}

const manifest = {
  generatedAt: new Date().toISOString(),
  version: "0.1.0",
  inputs: { siteRef, siteSha },
  artifacts: entries.sort((a, b) => a.name.localeCompare(b.name)),
};

writeFileSync(join(RELEASE_DIR, "release-manifest.json"), `${JSON.stringify(manifest, null, 2)}\n`);
console.log(`manifest: ${entries.length} artefato(s)`);
for (const e of manifest.artifacts) {
  console.log(`  ${e.name}  ${(e.bytes / 1024 / 1024).toFixed(1)} MB  sha256=${e.sha256.slice(0, 16)}…`);
}
