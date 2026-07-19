# blueprint-main - UBP (Universal Blueprint Platform)

## Purpose

Independent cloned git project (its own `.git`). Blueprint-first authoring: design the skeleton of a deliverable as a visual semantic graph, serve it to an LLM over MCP, model produces the artifact with hallucination controls.

## Ownership

This project owns its own internal conventions and docs. Root DOX governs only its placement under `D:\claude`, not its internals.

## Local Contracts

- Source of truth for this project: its own `README.md`, `BLUEPRINT.md`, `docs/decisions/`, and `tasks/` - read those before editing here.
- Stack: TypeScript, MCP-native (stdio tools for Claude Desktop/Code & Cursor), local-first single HTML (`web/`), optional Supabase/Postgres/Turso/REST.
- Since it is independently versioned, keep design decisions in its own docs, not in root DOX.

## Verification

E2E/smoke scripts at repo root: `smoke.mjs`, `features-e2e.mjs`, `purpose-e2e.mjs`, plus `src/__tests__`. See its `package.json` scripts.
