# Branch Protection — kidev-tec/app-GestaoEducacional

> **Política proposta — aplicação é responsabilidade humana (Rafael, item BG-02).**
> Aplicar somente **após** o merge do PR #1 (branch `docs/foundation-readiness`) com todos os checks verdes.
> `staging-local` permanece sandbox desprotegido. Estado atual (AS-IS 2026-12-07): 51/51 branches com `protected:false`.

## Regras propostas para `main` e `staging`

- **Required status checks** (nomes exatos dos jobs da lane CI/CD — ID estável = nome do check):

  `setup-doctor` · `lint-format` · `typecheck` · `unit-coverage` · `site-pin-verify` ·
  `desktop-build` · `kit-validate` · `gpg-verify` · `secret-scan` · `sast-codeql` ·
  `dependency-audit` · `sbom-licenses` · `quality-gate`

- Exigir **PR** com **1 approval independente** (self-approval bloqueado).
- **Dismiss stale approvals** quando novos commits entram no PR.
- Exigir **resolução de conversas** antes do merge.
- Exigir branch **up-to-date** antes do merge.
- **Include administrators** (regras valem para admins).
- Bloquear **force-push** (`non_fast_forward`) e **deleção**.
- Histórico **linear** (merge via squash/rebase, sem merge commits).
- `web_commit_signoff_required: true` (settings do repo).
- **Bypass**: apenas `@kidev-tec` (humano), modo `always`, documentado — nenhum agente/bot.
- **CODEOWNERS review exigido: NÃO ativar nesta fase** (CODEOWNERS global `*` já cobre tudo;
  `require_code_owner_review: false` — a revisão independente de 1 approval já cobre).

## Rascunho de payload (DRAFT)

Aplicar via `gh api -X POST /repos/kidev-tec/app-GestaoEducacional/rulesets`.
**DRAFT: validar nomes de parâmetros contra a documentação da API no momento da aplicação.**

```json
{
  "name": "foundation-protection",
  "target": "branch",
  "enforcement": "active",
  "conditions": { "ref_name": { "include": ["refs/heads/main", "refs/heads/staging"], "exclude": [] } },
  "rules": [
    {
      "type": "required_status_checks",
      "parameters": {
        "required_status_checks": [
          { "context": "setup-doctor" },
          { "context": "lint-format" },
          { "context": "typecheck" },
          { "context": "unit-coverage" },
          { "context": "site-pin-verify" },
          { "context": "desktop-build" },
          { "context": "kit-validate" },
          { "context": "gpg-verify" },
          { "context": "secret-scan" },
          { "context": "sast-codeql" },
          { "context": "dependency-audit" },
          { "context": "sbom-licenses" },
          { "context": "quality-gate" }
        ],
        "strict_required_status_checks_policy": true
      }
    },
    {
      "type": "pull_request",
      "parameters": {
        "required_approving_review_count": 1,
        "dismiss_stale_reviews_on_push": true,
        "require_code_owner_review": false,
        "require_last_push_approval": false,
        "required_review_thread_resolution": true
      }
    },
    { "type": "non_fast_forward" },
    { "type": "deletion" }
  ],
  "bypass_actors": [{ "actor_id": "<id-da-conta-kidev-tec>", "actor_type": "user", "bypass_mode": "always" }]
}
```

Aplicador: **Rafael (humano)**. Nenhum agente altera settings administrativos (SPEC GOV princípio 3).
