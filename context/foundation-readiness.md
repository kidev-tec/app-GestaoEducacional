# Foundation Readiness — Desktop (baseline candidate, F0 reconciliation 2026-12-10)

Status: BASELINE_CANDIDATE. Structural baseline only, recorded in FOUNDATION-FREEZE.md/json.
Three distinct states — do not conflate:

1. **Baseline candidata**: estrutura + evidências + CI verde no head ATUAL do PR #1 (pós-reassinatura: `5fc38cb`). Registrada, não aprovada.
2. **Aprovação humana**: PENDENTE — Ezequias deve revisar/aprovar o PR #1; Rafael decide merges. Sem isso, nada fica FROZEN.
3. **Integração**: BLOQUEADA — merge/deploy/branch-protection são ação humana. Nenhum merge da baseline até aprovação + proteção configurada.
## Structural acceptance (repo-specific)

- site-pin-verify + desktop-build no ci-pr; dependência do site (pin) não é imutável fora do gate.
- QG: ci-pr integral (lint-format, typecheck, unit-coverage 100×4, kit-validate, gpg-verify, secret-scan, sast-codeql, dependency-audit, sbom-licenses, quality-gate); thresholds intactos.
- DX/AX: AGENTS/README reconciliados; comandos setup/doctor/verify documentados; onboarding limpo NOT_RUN até medido.
## Evidence

- ci-pr (pull_request) verde: run [48438519850](https://github.com/kidev-tec/app-GestaoEducacional/actions/runs/48438519850) @ `5fc38cb`.
- ci-pr (push) verde: run [48438512355](https://github.com/kidev-tec/app-GestaoEducacional/actions/runs/48438512355) @ `5fc38cb`.
- PR #1: [kidev-tec/app-GestaoEducacional/pull/1](https://github.com/kidev-tec/app-GestaoEducacional/pull/1).
## F0 reconciliation residue (this branch)

- AGENTS.md `python` → `python3` (D-G12 MEDIUM): PENDING HUMAN CONSENT — agent-instruction file; edição preparada (linha 50).
- DES-DEC-01: NOT decidida por agentes — ver FOUNDATION-FREEZE.md (pendência humana com opções).
