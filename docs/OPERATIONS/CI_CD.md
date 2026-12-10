# CI/CD e supply chain

> **Foundation Readiness — fase CI/CD Foundation Hardening (SPEC v1.0.0 FROZEN).**
> Consolidado em 2026-12-09 (release t_2925d173). Foundation pronta ≠ produto 10/10:
> os gates abaixo provam a **estrutura**; funcionalidades de produto inexistentes seguem
> NOT_IMPLEMENTED com critérios de ativação (SPEC D-17) — nunca apresentadas como aprovadas.

## Estado real (comprovado por execução — SPEC D-18)

| Item                                                     | Estado                                                                   | Evidência                                                                                                                                                                                                                                                                                                                                                              |
| -------------------------------------------------------- | ------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Lane PR `ci-pr.yml` (13 jobs + agregador)                | READY                                                                    | runs [48002098311](https://github.com/kidev-tec/app-GestaoEducacional/actions/runs/48002098311) + [48002108232](https://github.com/kidev-tec/app-GestaoEducacional/actions/runs/48002108232) no head `1e5d90e` — 27/27 checks PASS; revisão independente t_dd76e97e **APPROVED** (25/25 requisitos SPEC + 16/16 regras; run 47989187368 no head `f8d0bf4`, 13/13 jobs) |
| `gates.yml` legado                                       | REMOVIDO                                                                 | paridade preservada em `ci-pr.yml`                                                                                                                                                                                                                                                                                                                                     |
| Pin imutável do site (SPEC D-8)                          | READY                                                                    | `config/site-pin.json` → site `da81cd4422daaf3d740fedd3928e2a12da076c64`; job `site-pin-verify` (checkout por SHA — nunca branch mutável; `npm ci --ignore-scripts` sem fallback)                                                                                                                                                                                      |
| Mutation testing (Stryker, break 95)                     | MEDIDO na fase: **95.56** (≥ break 95); lane nightly ainda sem run em CI | revisão t_dd76e97e (score real registrado)                                                                                                                                                                                                                                                                                                                             |
| Lanes nightly (`mutation-score`, `full-audit`) e release | NOT_VERIFIED                                                             | 0 runs (definição em `config/ci-jobs.json`)                                                                                                                                                                                                                                                                                                                            |

**Jobs da lane PR (IDs estáveis — renomear job = quebrar required check):**
`setup-doctor` (npm ci + doctor + pin do site) · `lint-format` (Biome `ci --error-on-warnings`) ·
`typecheck` · `unit-coverage` (100×4 no domínio `src/lib.ts` + `verify-coverage-reports.mjs`) ·
`site-pin-verify` · `desktop-build` (web-dist **do site pinado**) · `kit-validate` · `gpg-verify` ·
`secret-scan` (gitleaks) · `sast-codeql` · `dependency-audit` · `sbom-licenses` (CycloneDX +
allowlist) · `quality-gate` (agregador fail-closed, fonte `config/ci-jobs.json`).

Regras vigentes (SPEC): `npm ci` sem fallback em todo job; actions externas por SHA imutável
(`.github/ACTIONS.lock.json` + `verify-action-pins.mjs`); `permissions: {}` top-level +
permissões mínimas por job; resultado JSON por job (`report-result.mjs`) vinculado ao SHA do
head do PR; `concurrency` + `timeout-minutes` por job; zero segredos de produção.
Thresholds 100×4 e mutation break 95 são **intocáveis** — nunca rebaixar.

## Required checks + branch protection (proposta — HUMANO aplica)

Required checks para `staging`/`main` = os 13 jobs da lane PR acima (lista canônica:
`config/ci-jobs.json`, chave `pr`). Proposta completa (payload ruleset, PR obrigatório com
1 approval independente, dismiss stale, linear history, bloqueio de force-push/delete):
`docs/GOVERNANCE/BRANCH_PROTECTION.md`.
Estado atual: **UNPROTECTED** — aplicação é responsabilidade humana (Rafael), somente após o
merge do PR #1 com checks verdes. Agentes não alteram proteções de branch.

## Pendências NOT_IMPLEMENTED / NOT_VERIFIED (reservadas à evolução do produto — SPEC D-17)

- **Design tokens/Storybook/regressão visual/a11y** — NOT_IMPLEMENTED (critérios registrados
  em `config/ci-jobs.json` → `notImplemented`; SPEC D-17/QG5: aprovação da fonte de tokens,
  Storybook cobrindo variantes/estados, baseline de visual regression, axe/WCAG 2.2 AA).
- **E2E integrado** — NOT_IMPLEMENTED (QG6: infra Playwright, matriz de cenários P0, runs
  estáveis em CI sem flaky não mitigado).
- **OpenAPI/SDK/breaking changes** — n/a para o app (gate de contrato api+site).
- **nightly/release lanes** — NOT_VERIFIED (0 runs agendadas; mutation-score local 95.56).

## Princípios permanentes

CI não deve receber segredos de produção em PR não confiável. Publicações externas e deploy
requerem configuração e aprovação humana. Relatório obrigatório ausente = FALHA (Req 14).
Nenhum gate entra como READY sem run real verde no head (D-18).
