import { defineConfig } from "vitest/config";

// GOV-2 D-3 — execução FLOOR: mesma suíte do CORE, include = T1 ∪ T2 do
// .github/quality-floor.json, SEM thresholds (gate = scripts/verify-quality-floor.mjs).
// O include DEVE ser igual a T1∪T2 (verificado pelo script). Config CORE (vite.config.ts) intocada.
export default defineConfig({
  test: {
    environment: "node",
    include: ["test/**/*.test.ts"],
    coverage: {
      provider: "v8",
      reporter: ["json-summary"],
      reportsDirectory: "coverage-floor",
      all: true,
      include: ["src/lib.ts"],
    },
  },
});
