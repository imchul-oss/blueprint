# blueprint-main - UBP (Universal Blueprint Platform)

## Purpose

Independent cloned git project (its own `.git`). Blueprint-first authoring: design the skeleton of a deliverable as a visual semantic graph, serve it to an LLM over MCP, model produces the artifact with hallucination controls.

## Ownership

This project owns its own internal conventions and docs. Root DOX governs only its placement under `D:\claude`, not its internals.

## Local Contracts

- Source of truth for this project: its own `README.md`, `BLUEPRINT.md`, `docs/decisions/`, and `tasks/` - read those before editing here.
- Stack: TypeScript, MCP-native (stdio tools for Claude Desktop/Code & Cursor), local-first single HTML (`web/`), optional Supabase/Postgres/Turso/REST.
- Since it is independently versioned, keep design decisions in its own docs, not in root DOX.

## Document Type Convention (2026-07-21)

Docs in this repo carry **no frontmatter**; their workspace doc-type (policy: `D:\claude\vault\wiki\schema.md`, 6 types record/policy/state/reference/spec/entity) is assigned **by convention** - project docs governed by this CLAUDE.md, not in the vault/basic-memory graph, so per-file YAML would have no consumer. Pattern → type:

- `CLAUDE.md` → **policy**
- `tasks/plan.md` → **spec**
- `docs/decisions/ADR-*.md` → **record**
- `README.md`, `BLUEPRINT.md`, `src/**/README.md`, `docs/decisions/README.md` → **reference**
- `tasks/todo.md`, `tasks/browser-verify.md` → **state**

**Enforced**: `src/__tests__/doc-convention.test.ts` (in `npm test` / vitest) asserts every tracked `.md` matches one of the patterns above - a new doc matching none fails until it is added here or renamed. Repo-local counterpart to the vault's `vault_lint` doc-type gate.

## Verification

E2E/smoke scripts at repo root: `smoke.mjs`, `features-e2e.mjs`, `purpose-e2e.mjs`, plus `src/__tests__`. See its `package.json` scripts.
