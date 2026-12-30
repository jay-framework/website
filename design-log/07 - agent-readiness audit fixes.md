---
title: "Agent-Readiness Audit Fixes"
number: 7
---

# Design Log #07 — Agent-Readiness Audit Fixes (ora scan, 2026-12-07)

**Status: [Implemented]** (website part). Framework follow-ups are tracked in jay DL #256–#260 and wix DL #61.

## Background

`npx ax audit jay-framework.dev` (ora scan #797196, scoring v3) scored the site **51/100 (C)**:

| Layer      | Score       |
| ---------- | ----------- |
| Discovery  | 7.67 / 16   |
| Access     | 29.17 / 45  |
| Usability  | 28.5 / 66   |
| Payments   | n/a         |

Each failing check was traced to the place that produces it. Most fixes belong in the framework
(the generator, server or deploy adapter), not in the site.

## Problem

The site's agent-discovery files are hand-authored (DL #214/#216 in jay: "agent authors it"), and
several were wrong in ways Jay's own validators did not catch:

1. `ard.json` / `ai-catalog.json` identifiers used `urn:air:jay-framework:…`. ARD (Appendix C) requires
   the publisher segment to be the **FQDN** (`urn:air:jay-framework.dev:…`), so 0/10 entries were valid.
2. `ai-catalog.json` lacked `specVersion: "1.0"`, which the AI Catalog schema requires.
3. `/.well-known/api-catalog` had no RFC 9727 `item` links.
4. `.jay` `site.logo` pointed at `/jay-logo-spider.svg`, which does not exist, so the Organization
   JSON-LD logo was a dead URL.
5. The homepage had no canonical URL, `og:type` or `og:image`, and no pricing signal. Jay is free,
   and nothing said so in a form agents can read.

## Questions and Answers

**Q1. Which URN shape satisfies both the ARD spec and Jay's validator?**
The spec allows `urn:air:<publisher>:<name>[:<kind>]`. Jay's validator (v0.26.8) requires exactly three
segments. We use `urn:air:jay-framework.dev:<name>:<kind>` (e.g. `…:designer-guide:doc`), which is valid
under both. Jay DL #256 fixes the validator to follow the spec.

**Q2. Can `ai-catalog.json` stay a byte-copy of `ard.json`?**
Yes. ARD's top level is open (`additionalProperties: true`), so `specVersion` and `host` are legal in
`ard.json`. Keeping the two files identical also keeps Jay's "alias must be a copy" check green.

**Q3. Pricing: add a /pricing page?**
No. Jay is free (Apache-2.0). A `SoftwareApplication` JSON-LD block with `offers: { price: "0" }` and
`isAccessibleForFree` says this where agents look for it, without a marketing page that says nothing.

**Q4. Canonical host: apex or www?**
`www` (owner decision, 2026-12-07). The live site already redirects the apex to `www.`, so `site.baseUrl`
is now `https://www.jay-framework.dev`, and every absolute URL (canonical, og:url, JSON-LD, sitemap,
robots.txt, llms.txt, ARD, api-catalog) uses it. ARD URNs and `trustManifest.identity` keep the
registrable domain `jay-framework.dev`: the URN publisher is a domain, not a host, and `www` sits under it.

**Q5. Trust-anchor pages (/about, /contact, /privacy)?**
`/about` explains the framework (owner decision) and carries a `#contact` section that points to GitHub
issues. It is linked from the footer on every page. **Privacy is open, pending legal.** React links to the
LF Projects privacy policy because React is a Linux Foundation project. Jay is not, so that policy would
misstate who controls visitor data: LF Projects, LLC is named as the controller and its processing is
described. This site's actual processing (Wix hosting, Google Analytics `G-SZ2707EPQV`) is not described.
Use the operator's real policy (Wix's, if Wix operates the site) or a short site-specific notice that
links to it.

## Design (what changed)

| File | Change |
| ---- | ------ |
| `public/.well-known/ard.json` | FQDN-anchored identifiers; `specVersion: "1.0"`; `host` block; per-entry `trustManifest` `{ identity: "https://jay-framework.dev", identityType: "https" }` |
| `public/.well-known/ai-catalog.json` | Byte-identical copy of `ard.json` (Q2) |
| `public/.well-known/api-catalog` | Catalog context with `item` links (skills index, ARD, llms.txt, docs); `/` context gains `service-doc` + `describedby`. `publish-skills` preserves both (it only rewrites `agent-skills`) |
| `.jay` | `baseUrl` → `https://www.jay-framework.dev` (Q4); `logo` → the real hosted SVG; `sameAs` adds the GitHub org and npm org |
| `src/pages/page.jay-html` | `<link rel="canonical">`, `og:type/site_name/url/title/description/image`, `twitter:card`, `SoftwareApplication` JSON-LD with a free `Offer` |
| `src/pages/about/*` | New `/about` page (Q5): what Jay is, how it works, open source, contact |
| footer (component + every page) | `About` link |

✅ Good: `"identifier": "urn:air:jay-framework.dev:jay:skill"`
❌ Bad: `"identifier": "urn:air:jay-framework:skills:jay"`. The publisher is not a domain.

## Classification of the remaining findings

```mermaid
flowchart LR
  A[ora findings] --> W[Website - this DL]
  A --> F[Jay framework]
  A --> X[Wix deploy / platform]
  A --> N[Not applicable]
  F --> F1["#256 ARD/catalog validator + linkset type"]
  F --> F2["#257 markdown representations"]
  F --> F3["#258 npm metadata + skill when-to-use"]
  F --> F4["#259 WebMCP production readiness"]
  F --> F5["#260 default head metadata + JSON-LD"]
  X --> X1["wix #61 llms.txt/robots sync, sitemap, MCP"]
```

| Finding (check id) | Owner | Where |
| --- | --- | --- |
| `ard-catalog`, `ard-entries-valid`, `ai-catalog-published`, `ard-trust-manifest`, `api-catalog-rfc9727` (items) | Website | this DL |
| `metadata-completeness`, `pricing-info`, `json-ld-entity-linking` | Website | this DL |
| ARD validator accepted non-FQDN URNs; api-catalog served as `octet-stream` | Framework | jay #256 |
| `markdown-negotiation(-vary)`, `markdown-url-fallback`, `markdown-link-alternate`, `link-headers-discovery`, `agent-friendly-404`, `agent-ua-markdown` | Framework | jay #257 |
| `npm-sdk-package`, `cli-tool`, `agent-instruction`, `skills-sh-listed`, `agent-plugins-repo` | Framework | jay #258 |
| `webmcp` (8 pts) | Framework, then website installs the plugin | jay #259 |
| `org-schema-completeness` (contactPoint), canonical/og defaults on every page | Framework | jay #260 |
| `sitemap`, `llms-txt-links-resolve` (Wix default llms.txt is served instead of Jay's) | Wix deploy | wix #61 |
| `/_api/mcp` "Site Visitor Assistant": `mcp-tool-naming`, `mcp-instructions`, `mcp-tool-annotations`, `mcp-error-handling`, `mcp-output-schema`, `registry-branding`, `mcp-registry-listed` | Wix platform | wix #61 (forward) |
| `trust-anchors` (/about, /contact, /privacy) | Website | /about + #contact done; /privacy pending legal (Q5) |
| `agentic-search-specific` (docs title lacks "API"/"CLI"; no per-tool page) | Website content | open |
| `openapi-spec`, `public-api`, `json-error-responses`, `oauth-*`, `auth-md-*`, `sandbox-environment`, `nlweb-*`, `a2a-agent-card`, `web-bot-auth-directory`, `chatgpt-app-listed`, payments | Not applicable | a framework docs site has no product API or accounts |

## Verification

- `npm run validate`: 0 errors, 81 warnings (same as before the change).
- Clean `npm run build`: sitemap, robots.txt and llms.txt list `https://www.jay-framework.dev/...`,
  including `/about`. ⚠️ An incremental build keeps the previous build's robots.txt/llms.txt (jay DL #256,
  item 6). Build from a clean `build/` until that is fixed.
- `npm run build && npm run serve`: the homepage head carries the canonical URL, og:* tags and three
  JSON-LD blocks (Organization, WebSite, SoftwareApplication). All three parse as JSON.
- ⚠️ Not verified live: this environment cannot reach `jay-framework.dev` or `ora.ai`. Re-run
  `npx ax audit www.jay-framework.dev --force` after deploy.

## Trade-offs

- The OG/canonical tags are hand-written on the homepage only. Jay #260 makes them framework defaults
  for every page. Remove these lines once that ships.
- `trustManifest` uses an `https` identity with no signature or attestations. That is the weakest
  trust level, but it is honest and binds every entry to our domain.


## Implementation Results — committed robots.txt (2026-12-30)

`public/robots.txt` is now committed (`.gitignore` ignored it), because `validate` warns when it is
missing. The content equals what the build generated. An authored file always wins: the build copies
`public/` and generates its own `robots.txt` only when none exists, so there is one version. If
`site.baseUrl` in `.jay` changes, update the `Sitemap:` line too.
