# Interfaces

## Liquid Parser Contract (`index.html` ← `README.md`)
`index.html` initializes every parsed collection to an empty string or empty array (`'' | split: ''`) before splitting `README.md` so absent sections degrade gracefully without Liquid `nil` mismatches.

- `profile:name`, `profile:roles`, `profile:summary`: Hero identity, `<title>`, `<meta name="description">`, and Open Graph / Twitter tags.
- `profile:portrait`: Delegated to `_includes/profile-portrait.html`.
- `profile:metrics`: Parsed on `<li` into `.metrics-grid` (`<strong>` value + `<small>` label).
- `profile:flagship` & `profile:opensource`: Parsed on `<li` (`href="..."`, `<strong>` title, `<code>` tag, `<small>` description). Flagship entries whose tag contains `Ministry` or title contains `Bible` receive `.is-ministry` styling.
- `profile:career`: Parsed on `<li` (`data-kind="role"` vs `data-kind="client"`, `<strong>` org, `<em>` role, `<code>` period/context, `<small>` description). Consecutive `client` entries group automatically into `.career-clients-block` / `.career-clients-grid`.
- `profile:research`: Parsed on `<li` (`href="..."`, anchor title, `<small>` description).
- `profile:tools` & `profile:domains`: Parsed from badge `alt="..."` attributes and middle-dot (`·`) separated domain names.
- `profile:contact`: Parsed from `<a ` links; `data-profile-resume`, `decapodlabs.ai`, and `biblewithinreach.app` also populate hero action buttons.

## Inbound Contracts
- **Synced content (`README.md`)**: Delivered from `alexhraber/alexhraber` onto branch `sync-profile-readme` and reviewed via `.github/workflows/profile-readme-pr.yml`.
- **Static assets**: `./assets/alex-raber-resume.pdf` and `./assets/profile/site.css` served directly by GitHub Pages.

## Outbound Dependencies
| Dependency | Purpose | Fallback / Handling |
|---|---|---|
| Google Fonts (`Barlow Condensed`, `DM Sans`, `IBM Plex Mono`) | Editorial display, body, and monospace typography | Local `@font-face` (`Display Fallback`), `system-ui`, and `ui-monospace` fallbacks |
| External destinations (`decapodlabs.ai`, `biblewithinreach.app`, `github.com`, `linkedin.com`, `x.com`) | Outbound links from flagship, open-source, research, and contact sections | Plain `<a>` anchors; no third-party JS embeds |

## Data Ownership
- **`alexhraber/alexhraber.github.io` owns**: Visual presentation (`index.html`, `_includes/profile-portrait.html`, `assets/profile/site.css`) and Pages PR workflow (`.github/workflows/profile-readme-pr.yml`).
- **`alexhraber/alexhraber` owns**: Authoritative profile content in `README.md`.

## Failure Semantics
| Failure Class | Detection | Recovery |
|---|---|---|
| Missing optional marker in `README.md` | Section guard evaluates empty array/string | Section cleanly omitted without breaking page layout |
| Jekyll Liquid syntax error | GitHub Pages build failure | Fix Liquid tag/filter in `index.html` and re-verify locally |
| Responsive layout overflow | Headless Chrome desktop/mobile screenshot verification | Adjust grid/breakpoint rules in `assets/profile/site.css` |

<!-- decapod:capability-overlay:public-api:start -->

Generated capability obligations: `public-api` is declared for this project. These are decisions and proof requirements, not claims of implemented behavior. Resolve each against project source and tests; record unsupported or non-applicable mechanisms explicitly.

## Public API Capability Overlay

### API Contract Requirements
- All public endpoints MUST define explicit request/response schemas
- Versioning strategy MUST be documented (URL path or header-based)
- All public endpoints MUST implement idempotency for mutating operations
- Rate limiting and pagination MUST be implemented for list endpoints

### Compatibility Guarantees
- Backward-compatible changes ONLY within a version
- Breaking changes require new version (v1, v2, etc.)
- Deprecation and removal policy MUST be selected for this project and proven against its consumers

### Security Requirements
- All public endpoints MUST implement authentication
- Abuse-control enforcement point MUST be a documented project decision
- Input validation MUST reject malformed requests with typed errors
<!-- decapod:capability-overlay:public-api:end -->

<!-- decapod:codebase-contract:start -->

## Codebase Contract Snapshot

- CLI/RPC/protocol surfaces (0): none detected
- Manifest authority path: `.decapod/managed/.manifest.json`
<!-- decapod:codebase-contract:end -->

<!-- decapod:codebase-attestation:start -->

## Codebase Attestation

- Repository signal fingerprint: `3d3082732116b60274c4997ecbed9bc18d1870c9f0691a41fdc245db19ce90cf`
- Significant implementation surfaces: `.github/` (2 files), `README.md/` (1 files), `assets/` (2 files), `scripts/` (1 files)
- Refreshed from the current codebase by `decapod rpc --op specs.refresh`
<!-- decapod:codebase-attestation:end -->
