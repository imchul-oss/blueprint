// Doc-type convention check (문서구조화 2026-07-21): every tracked .md must resolve to a
// type via the CLAUDE.md "Document Type Convention" patterns. A .md matching none is an
// unclassified new doc — add a pattern to CLAUDE.md (or rename) so its type is known.
// Mirrors the vault's vault_lint doc-type gate; canon is CLAUDE.md + vault/wiki/schema.md.
import { describe, it, expect } from "vitest";
import { readdirSync, statSync } from "node:fs";
import { join, relative, basename, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const SKIP = new Set(["node_modules", ".git", "dist", "coverage", ".vitest"]);

function walk(dir: string, acc: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    if (SKIP.has(name)) continue;
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, acc);
    else if (name.endsWith(".md")) acc.push(relative(ROOT, p).replaceAll("\\", "/"));
  }
  return acc;
}

// pattern -> type. First match wins. Keep in sync with CLAUDE.md "Document Type Convention".
const RULES: [RegExp, string][] = [
  [/^CLAUDE\.md$/i, "policy"],
  [/(^|\/)plan\.md$/i, "spec"],
  [/^docs\/decisions\/ADR-.*\.md$/i, "record"],
  [/(^|\/)(README|BLUEPRINT)\.md$/i, "reference"],
  [/(^|\/)(todo|browser-verify)\.md$/i, "state"],
];

function docType(rel: string): string | null {
  for (const [re, t] of RULES) if (re.test(rel) || re.test(basename(rel))) return t;
  return null;
}

describe("doc-type convention", () => {
  it("every repo .md resolves to a type via the convention", () => {
    const unclassified = walk(ROOT).filter((f) => docType(f) === null);
    expect(unclassified, "Unclassified docs — add a pattern to CLAUDE.md or rename").toEqual([]);
  });
});
