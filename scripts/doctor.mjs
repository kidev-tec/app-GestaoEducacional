import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";

const required = ["package-lock.json", "AGENTS.md", "apps/desktop/package.json"];
const checks = required.map((path) => ({ name: path, pass: existsSync(new URL(`../${path}`, import.meta.url)) }));
checks.push({ name: "Node 22", pass: process.versions.node.split(".")[0] === "22" });
for (const [name, command, args] of [
  ["npm", "npm", ["--version"]],
  ["Python 3", "python3", ["--version"]],
]) {
  const r = spawnSync(command, args, { stdio: "ignore", shell: process.platform === "win32" && command === "npm" });
  checks.push({ name, pass: r.status === 0 });
}
const pinPath = new URL("../config/site-pin.json", import.meta.url);
let pinMsg = "site-pin.json AUSENTO — rodar `git commit` do pin (D-8)";
if (existsSync(pinPath)) {
  const pin = JSON.parse(readFileSync(pinPath, "utf8"));
  pinMsg = `PINNED @ ${pin.sha.slice(0, 7)} (${pin.repo}, checkout por SHA — D-8)`;
  if (!/^[0-9a-f]{40}$/.test(pin.sha)) {
    pinMsg = `PIN INVÁLIDO (sha não é 40-hex): ${pin.sha}`;
    process.exitCode = 1;
  }
}
const fullBuildPrerequisite = existsSync(new URL("../../site/apps/web/package.json", import.meta.url));
console.log(`Full desktop web build sibling site checkout: ${pinMsg}`);
console.log(
  `Sibling site (../../../site): ${fullBuildPrerequisite ? "PRESENT" : "MISSING; local main-only verification still possible"}`,
);
console.log(JSON.stringify({ checks, sitePin: pinMsg }, null, 2));
if (checks.some((c) => !c.pass)) process.exitCode = 1;
