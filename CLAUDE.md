# CLAUDE.md

This is a Jay Stack project — the official website for the Jay Framework.

## Getting Started

Run `npm run setup` then `npm run agent-kit` to generate the agent kit.

Read `agent-kit/` for contracts, plugin references, and role guides. See the `/jay` skill for full details on the agent kit structure, CLI commands, and project organization.

Before making changes, read `agent-kit/plugins-index.yaml` and the relevant role guide (`agent-kit/designer/`, `agent-kit/developer/`, etc.).

Run `npm run validate` after changes. There are two passes: `npm run validate` checks the page templates, and `npm run validate -- --tier-2` validates the final rendered content (dynamic `[slug]` routes expanded) — run a build first, and see the SEO Metadata section below.

## SEO Metadata

Markdown-synced pages (`/design-log/*`, `/docs/*`) get their `<title>` and `<meta name="description">` from frontmatter via `@jay-framework/markdown`. Source markdown mostly lacks descriptions and has long titles, which fails the `--tier-2` SEO validation.

This is handled by a two-layer pipeline (see Design Log #06):

- **Deterministic baseline** — the sync scripts (`sync:design-log`, `sync:docs`) inject a `description` (first-paragraph excerpt) and a length-budgeted `title` into frontmatter via `scripts/seo-meta.cjs`. Always valid, zero-cost, offline.
- **Agent overrides** — `npm run generate:seo` asks Claude for higher-quality titles/descriptions, cached in `config/seo-meta.json` (keyed by content hash, committed to git). It only (re)generates new or changed docs and runs as part of `build:production`. It uses `@anthropic-ai/claude-agent-sdk`, which authenticates with your `claude login` credentials (same as the `claude` CLI) — no `ANTHROPIC_API_KEY` needed, though one is honored if set. If the agent is unavailable (not logged in / offline) it degrades gracefully to the baseline.

When editing the `<title>` suffix in a `[slug]` template, keep it in sync with the per-section suffix map in `scripts/seo-meta.cjs` (it sets the title length budget). Never put literal `{...}` in metadata — it's parsed as a binding; `seo-meta.cjs` strips braces for this reason.

## Design Log

This project publishes three design logs: the framework's (`jay-framework/jay`), Wix's (`jay-framework/wix`), and this site's own (`./design-log/`). Design logs capture design decisions as they happen and are the source of truth for the architecture.

### Syncing

Run `npm run sync:design-log` to pull the latest design log. This clones the design-log folders from the jay and wix repos, picks up the local `./design-log/`, processes markdown files into `content/design-log/`, copies images to `public/design-log/`, uploads new images to Wix Media, and generates the media map. The script caches the commit hash and skips re-cloning when up to date. Use `--force` to re-sync regardless.

### Where Design Logs Live

- **This site's design logs** are authored in `./design-log/` (`NN - title.md`), cataloged in `./design-log/index.md`. Edit them there — `content/design-log/` is generated (gitignored) and overwritten by sync.
- **Framework and Wix design logs** are synced read-only into `content/design-log/jay/` and `content/design-log/wix/` (each with an `index.md`). Never edit them here: framework design changes belong in `jay-framework/jay`. If you find a wrong claim in one, report it (or fix it upstream) rather than patching the synced copy.
- "DL#N" refers to this repo's logs; qualify cross-repo references (e.g. "jay DL#50").

### Design Log Methodology

This project follows a rigorous design log methodology for all significant features and architectural changes (canonical: [yoavaa/design-log-methodology](https://github.com/yoavaa/design-log-methodology/blob/main/design-log.mdc)). **The design log is the source of truth.** Any plan — whether provided by the user, generated during plan mode, or inferred — must be validated against the design log before implementation. If a plan deviates from the design log, flag the deviation and follow the design log. Do not accept or implement plans that contradict the design log without explicit user approval to change the design.

#### Before Making Changes

1. **Check design logs first** — Before searching the codebase or guessing at how things work, read `./design-log/index.md` (this site) and, for framework behavior, `content/design-log/jay/index.md` (run `npm run sync:design-log` if `content/` is missing), then the related design logs. They explain the architecture, patterns, rationale, and constraints. Use them as your starting point, not blind code searching.
2. **For new features**: Create design log first, get approval, then implement.
3. **Prioritize prevention over features** — For any new task, bug, or feature, evaluate solutions in this order:
   - **Validation first** — Can the problem be caught at build/validation time (`npm run validate`, `--tier-2`, `scripts/check-urls.mjs`, a sync-script check, a type check)? Add a check that detects the issue and reports it with a clear message. Most bugs become non-issues if they're caught early.
   - **Documentation second** — Can the problem be prevented by better guidance? Update this CLAUDE.md, a design log, or the agent-kit guides so AI agents and humans avoid the pattern.
   - **New code last** — Only add new mechanisms (scripts, plugins, components, pipeline steps) when validation and documentation cannot solve the problem. New surface has the highest maintenance cost.
4. **Name the shared cause before the second workaround** — if a change works around the same obstacle as a recent related DL, say so in Prior Art; two workarounds for one obstacle means redesign the obstacle (or, for a framework obstacle, raise it in `jay-framework/jay`).
5. **Serial-supersession tripwire** — if a DL supersedes or reverses (Creating #17) part of its own predecessor twice in a short span, stop and write a root-cause retrospective DL before the next increment.

#### When Creating Design Logs

1. **Structure**: Decisions for the Implementer (TL;DR) → Background → Problem → Prior Art / Adjacent Mechanisms → Questions and Answers → Design → Verification Criteria → Scope Pre-mortem → Implementation Plan → Examples → Trade-offs
2. **Lead with a "Decisions for the Implementer" TL;DR**: at the very top, list the settled decisions and the non-obvious constraints (the things a dev would otherwise reconstruct by reading the whole Q&A thread). Thoroughness lives below; navigability lives on top.
3. **Prior Art / Adjacent Mechanisms section**: before designing, enumerate existing mechanisms in the same area (sync scripts, Jay plugins, agent-kit contracts, related site and framework DLs) and state whether each solves or constrains the problem. This is the author's job up front — do not rely on review to surface what already exists.
4. **Minimize new surface (null hypothesis first)**: for every proposed new mechanism (script, plugin, component, contract, config), first state why an _existing_ primitive does not already suffice. Prefer subtraction. The simpler model is often also the more correct one — reach for new surface only after the null hypothesis fails.
5. **Trace it through the real code**: for any design touching runtime behavior or a data/build path (sync → `content/` → render, slow/fast phases, SEO pipeline), walk one concrete change through the actual functions with file:line citations _before_ declaring the design sound. Do not reason about runtime behavior abstractly — slow/fast phase boundaries, sync caching and skip logic, and build order are where designs break. Tag each step's claims per #16.
6. **Be specific**: Include file paths, type signatures, validation rules.
7. **Show examples**: Use ✅/❌ for good/bad patterns, include realistic code.
8. **Explain why**: Don't just describe what, explain rationale and trade-offs.
9. **Ask Questions (in the file)**: For anything that is not clear, or missing information.
10. **When answering questions**: keep the questions, just add answers.
11. **Be brief**: write short explanations and only what is most relevant.
12. **Draw Diagrams**: Use mermaid inline diagrams when it makes sense.
13. **Define verification criteria**: how do we know the implementation solves the original problem (e.g. `npm run validate`, `--tier-2` after a build, a rendered page check).
14. **Scope pre-mortem**: before the Implementation Plan, list what this will _not_ handle and decide each gap (defer / own DL). A multi-subsystem design is a program — decompose it; a long tail of follow-ups patching foreseeable gaps means the surface was under-specified.
15. **Boundary / multi-target changes need fixtures + a live example up front**: changes that cross a boundary (upstream repo → sync script → `content/`, server/client, build vs. dev, Wix Media upload) often fail _silently_ — invisible to types and validation — so plan fixtures and a running example from the start, not a late phase.
16. **Tag claims**: mark every checkable claim, above all the load-bearing ones (a file:line, "no new runtime", "primitive X suffices", a framework or platform behavior), ✅ verified (with the file:line read / command / test run), ⚠️ assumed, or ♻️ inherited (cite source DL §). Inherited claims count as assumed until re-verified in current code. Code comments are claims, not evidence. Unverified claims are what review attacks first.
17. **Reversals**: when a DL reverses a decision of an earlier DL, append `↩️ Reversed by DL#N: <reason>` to the original DL and its index line. (A reversal overturns one decision; `[Superseded by #N]` means the whole DL was replaced.) For high-stakes decisions, rejected alternatives may state "Revisit if: <observation>".

#### When Implementing

1. **Follow the implementation plan** phases from the design log.
2. **Never rewrite the initial design sections** once implementation started — append-only from here.
3. **Resolve assumptions first**: before each phase, verify its ⚠️/♻️ claims against the code or by running them.
4. **Then write tests** (or validation checks) or update existing ones to match new behavior, before the implementation.
5. **Implementation Results**: append results, findings, bugs, and deviations (with why the implementation differs from the design) as you go; after implementation, end with a summary of deviations.
6. **Run checks**: Include results (`npm run validate`, tests: X/Y passing) in Implementation Results.
7. **Claims falsified**: list in Implementation Results every claim (this DL or earlier) found wrong, and how. Write "none" if none.
8. **Corrections travel**: on finding a wrong claim in any of this repo's DLs: append a ⚠️ Correction block (never edit in place), add a ⚠️ pointer in every DL that depends on it (grep `design-log/`), append `⚠️ Corrected by DL#N` to its index line, and fix code/comments repeating it. For a wrong claim in a synced framework/Wix DL, correct it upstream.
9. **A new mini-design gets its own DL**: don't embed speculative design (own options/status) in an Implementation Results appendix — split and link it.

#### When Answering Questions

1. **Reference design logs** by number when relevant (e.g., "See DL#06", "jay DL#50").
2. **Use codebase terminology**: ViewState, Contract, JayContract, phase annotations.
3. **Show type signatures** and interfaces when they clarify the answer.

#### On User Feedback

1. **Assess feedback type**: Clarification → answer directly; Bug → fix or design log; Feature → evaluate design log need; Implementation issue → append to existing log.
2. **Append to existing design log** if: relates to in-progress work, missed constraint, implementation deviation, or refines existing design.
3. **Create new design log** if: new feature, multi-component change, architectural challenge, or affects multiple design logs.
4. **Ask clarifying questions** when: goal unclear, scope ambiguous, trade-offs exist, or missing context.
5. **Proceed directly** when: feedback specific and actionable, solution straightforward, no significant trade-offs.
6. **When uncertain**: State assumptions, propose options (quick fix vs. proper solution), ask for preference.

#### Design Log Index

1. **Maintain `./design-log/index.md`**: Catalog this site's design logs in markdown tables.
2. **After creating/updating**: Add new entries to the appropriate table.
3. **One line per entry, led by a status tag**: **[Design]** / **[Implemented]** / **[Parked]** / **[Rejected]** / **[Retrospective]** / **[Promoted]** / **[Superseded by #N]**. A partially implemented DL may qualify the tag with its phases (**[Implemented: A1–A3]**). After the tag, append any `↩️ Reversed by DL#N` (Creating #17) or `⚠️ Corrected by DL#N` (Implementing #8) markers. Keep descriptions to one short line — detail lives in the DL.
4. **Table format** — keep the `[Title](NN-slug)` link form; the sync script rewrites it into site URLs:
```markdown
   ## Category Name
   | # | Title | Description |
   |---|-------|-------------|
   | NN | [Title](NN-slug) | **[Status]** brief description |
```
5. **Group by feature area** once the list grows: e.g. Content Sync, Docs & Navigation, SEO & Agent Readiness.
