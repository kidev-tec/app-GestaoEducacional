# Contribuindo para o app-GestaoEducacional

Obrigado por contribuir. Este documento define o fluxo mínimo esperado de qualquer
contribuição — humana ou de agente. `AGENTS.md` (raiz) é a entrada canônica de políticas.

## Setup

- Node 22 (o pin de execução é feito pelos workflows via `setup-node`).
- `npm ci` — instala a partir do lockfile (nunca regenere/sincronize `package-lock.json`
  por rsync entre plataformas).
- `npm run setup`, `npm run doctor`, `npm run verify`.
- `python3 scripts/validate_kit.py` — valida DOCUMENTOS, não código da aplicação.
- O app desktop consome o site como checkout irmão em `../site` e o valida pelo pin
  imutável declarado em `config/site-pin.json` (job `site-pin-verify`).

## Fluxo de trabalho

1. Branch a partir de `main`/`staging`: `feat/*`, `docs/*`, `fix/*` (prefixo Conventional Commit).
2. Commits sempre assinados (`git commit -S`) e em Conventional Commits PT-BR
   (`feat(desktop): ...`, `docs(gov): ...`).
3. PR pequeno, usando o template do repo (`.github/PULL_REQUEST_TEMPLATE.md`) e o
   issue form adequado (`.github/ISSUE_TEMPLATE/`).
4. Fluxo de merge: branch → PR → `staging` → `main`. Nunca push direto em branches
   protegidas.
5. Dados de desenvolvimento são sintéticos — sem PII real, sem chaves de produção.

## Definição de pronto

Consulte `docs/GOVERNANCE/DEFINITION_OF_DONE.md`, `docs/GOVERNANCE/QUALITY_GATES_100.md`
e `docs/GOVERNANCE/WORKFLOW.md`. Os gates obrigatórios vivem no CI (workflows do repo);
hooks locais são opcionais e **nunca** substituem os gates do CI.

## Labels

Use a taxonomia do repo ao abrir/triar issues:

- **type**: `bug`, `enhancement`, `documentation`, `type:debt`, `type:design`,
  `type:security`, `type:compliance`, `type:architecture`
- **priority**: `priority:P0`..`priority:P3`
- **domain**: `domain:api`, `domain:web`, `domain:desktop`, `domain:infra`,
  `domain:finance`, `domain:education`, `domain:crm`
- **risk**: `risk:low`..`risk:critical`
- **agent**: `agent:eligible`, `agent:assigned`, `agent:human-review-required`
- **gate**: `gate:DES`, `gate:API`, `gate:REG`, `gate:QG`, `gate:DX`, `gate:AX`

Status de trabalho é gerenciado no GitHub Projects (fonte canônica) — não em labels.
