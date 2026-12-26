# Architecture

## Direction
GitHub Pages Jekyll site that compiles directly from the synced `README.md` via Liquid `include_relative` and deterministic marker splitting. Stock Jekyll builds the site, and HTML and CSS render all default content.

## What This Project Is
`alexhraber.github.io` is Alex H. Raber's personal website hosted on GitHub Pages. It transforms the structured HTML comment sections of `README.md` into a dark green editorial site covering his flagship work (Decapod, Memoria, Darkmatter, Bible Within Reach in a symmetric 2×2 grid), open-source ecosystem, verified `400+ ★` / `15+ yrs` metrics, career ledger, selected research, toolkit, and contact/sponsorship links.

Architectural principles:
- **Progressive enhancement**: Semantic HTML and CSS render the page and ASCII artwork. A dependency-free browser module adds the optional hover animation.
- **Content/presentation separation**: All prose and entries live in `README.md`; layout, visual hierarchy, and responsive presentation live in `index.html`, `_includes/profile-portrait.html`, and `assets/profile/site.css`.
- **Graceful Liquid degradation**: Every parsed section initializes to an empty string or empty array so missing optional markers never render broken markup.

## Current Facts
- Runtime/languages: HTML/Liquid (`index.html`, `_includes/profile-portrait.html`), CSS (`assets/profile/site.css`), JavaScript (`assets/profile/ascii-ripple.js`), Markdown (`README.md`), GitHub Actions YAML.
- Detected surfaces: GitHub Pages Jekyll static site, automated README sync PR workflow.
- Product type: `documentation_or_site`.

## Architecture Map
- `index.html`: Jekyll/Liquid homepage template parsing `<!-- profile:* -->` sections from `README.md` into semantic sections (`header`, `main`, `.hero`, `.metrics-bar`, `#work`, `#opensource`, `#career`, `#research`, `#toolkit`, `footer#contact`).
- `_includes/profile-portrait.html`: Extracts the framed ASCII portrait between `<!-- profile:portrait -->` and `<!-- /profile:portrait -->` and computes `--portrait-columns` and `--portrait-rows`.
- `assets/profile/site.css`: Responsive stylesheet defining the dark green theme, yellow-green accent for Bible Within Reach, telemetry strip, flagship cards, open-source 2-column grid, career timeline with nested 2x2 client mandates grid, and mobile breakpoints (`1020px`, `960px`, `720px`).
- `assets/profile/ascii-ripple.js`: Reads the rendered ASCII text and native font metrics, then draws a pointer-local displacement on a temporary canvas. The animation settles on pointer exit and pauses for text selection and reduced motion.
- `README.md`: Synced copy of `alexhraber/alexhraber` `README.md`.
- `assets/alex-raber-resume.pdf`: Published résumé PDF served statically at `./assets/alex-raber-resume.pdf`.
- `.github/workflows/profile-readme-pr.yml`: Opens or updates a pull request from `sync-profile-readme` into `master` whenever `alexhraber/alexhraber` pushes a README update.

## Data Flows
- `alexhraber/alexhraber` pushes synced `README.md` commits to branch `sync-profile-readme`.
- `.github/workflows/profile-readme-pr.yml` opens or refreshes a reviewable pull request into `master`.
- Upon merge to `master`, GitHub Pages runs Jekyll, evaluating `index.html` and `_includes/profile-portrait.html` against `README.md` and publishing the generated HTML and static assets to `https://alexhraber.github.io/`.

## Strongest Existing Primitives
- `_includes/profile-portrait.html`: Deterministic Liquid extraction of the framed ASCII portrait and dimension calculation.
- `index.html`: Liquid marker parser with safe empty-array initialization and semantic HTML output.
- `assets/profile/site.css`: Dark green CSS palette and responsive grid breakpoints.

## Store Boundaries
- **Plane 1 — Upstream content & presentation Git repos (`master`)**: `alexhraber/alexhraber` `README.md` is authoritative for all profile text and links; `alexhraber/alexhraber.github.io` `master` owns `index.html`, `_includes/profile-portrait.html`, client assets in `assets/profile/`, `.decapod/config.toml`, `.decapod/governance.json`, and signed living specs (`.decapod/managed/specs/*.md`).
- **Planes 2 & 3 — Private Memoria Git sidecar (`alexhraber/alexhraber.github.io.decapod`)**: Bare sibling Git repository (`[repo].backend = "local"`, `[state] backend = "sidecar"`, `suffix = ".decapod"`, `private_only = true`) holding orchestration tasks, leases (`refs/decapod/leases/*`), knowledge, and migrated SQLite export refs (`refs/decapod/migration/sqlite-export/*`). Operational state commits never pollute `alexhraber.github.io`.
- **Plane 4 — Host-local witness custody**: `.decapod/data/witnesses.db` retains host-local execution nonces/witnesses outside Git; legacy `.decapod/data/decapod.db` has been retired and replaced by `.decapod/data/decapod.db.pre-v1-backup` (verified SHA-256 intact).

## Happy Path Sequence
```text
sync-profile-readme push -> profile-readme-pr.yml opens PR -> merge to master -> GitHub Pages Jekyll build -> https://alexhraber.github.io/ live
```

## Error Path
```mermaid
sequenceDiagram
  participant Sync as sync-profile-readme
  participant Pages as GitHub Pages (Jekyll)
  Sync->>Pages: Merge PR into master
  Pages--xPages: Liquid syntax or missing include error
  Pages-->>Sync: Deployment check fails; prior static build stays live until repaired
```

## Delivery Plan (first 3 slices)
- Slice 1: Extend `index.html` Liquid parser for `summary`, `metrics`, `flagship`, `opensource`, and `career` (role + client) markers.
- Slice 2: Extend `assets/profile/site.css` with telemetry strip, flagship cards, open-source index grid, career timeline + inset client grid, and mobile layout polish.
- Slice 3: Verify rendered desktop/mobile screenshots and publish alongside `alexhraber/alexhraber`.

## Topology
```mermaid
flowchart LR
  RM["README.md (synced)"] --> IDX["index.html (Jekyll/Liquid)"]
  RM --> PORT["_includes/profile-portrait.html"]
  PORT --> IDX
  CSS["assets/profile/site.css"] --> OUT["Static Site (alexhraber.github.io)"]
  IDX --> OUT
```

## Execution Path
- **Ingress**: `sync-profile-readme` branch updates arrive from `alexhraber/alexhraber` and open/refresh a PR via `.github/workflows/profile-readme-pr.yml`.
- **Build**: Merging to `master` triggers GitHub Pages Jekyll evaluation of `index.html` and `_includes/profile-portrait.html` against `README.md`.
- **Delivery**: Static HTML, CSS, the ASCII hover module, and the PDF résumé publish to `https://alexhraber.github.io/`.

## Concurrency and Runtime Model
- **Execution model**: Jekyll compiles the site at build time. The optional ASCII enhancement allocates a canvas and schedules animation frames only during pointer interaction and settling.
- **Isolation boundaries**: `.github/workflows/profile-readme-pr.yml` serializes PR management under `concurrency: { group: profile-readme-pr, cancel-in-progress: false }`.

## Data and Contracts
- **Inbound contracts**: Marked sections inside `README.md` (`profile:name`, `profile:roles`, `profile:portrait`, `profile:summary`, `profile:metrics`, `profile:flagship`, `profile:opensource`, `profile:career`, `profile:research`, `profile:tools`, `profile:domains`, `profile:contact`).
- **Outbound contracts**: Static homepage with optional client-side ASCII motion and a downloadable PDF résumé at `https://alexhraber.github.io/`.
- **Data ownership**: `alexhraber.github.io` owns the Jekyll templates and client assets. `alexhraber/alexhraber` owns canonical `README.md` content.

## ADR Register
| ADR | Title | Status | Rationale | Date |
|---|---|---|---|---|
| ADR-001 | Render Pages homepage from synced README markers via stock Jekyll Liquid | Accepted | Zero build chain, zero JS, single content source | 2026-11-20 |
| ADR-002 | Add Building Now, Open Source, Telemetry, and Career Ledger sections | Accepted | Elevates Decapod, Memoria, Darkmatter, Bible Within Reach, and career timeline in the dark green editorial system | 2026-12-08 |
| ADR-003 | Align flagship grid to symmetric 2×2 for 4 flagship entries, fix `@alexhraber` Twitter creator metadata, and bind `decapod-validate.yml` coverage | Accepted | Matches canonical 4-card `profile:flagship` set from `alexhraber/alexhraber#6`, eliminates stale `@raberhalex` meta tag, enforces `min-width: 0` grid containment, and brings repository entrypoints to Decapod `0.200.0` | 2026-12-23 |
| ADR-004 | Cut over Decapod control-plane state from legacy SQLite `decapod.db` to private Memoria Git sidecar (`alexhraber/alexhraber.github.io.decapod`) | Accepted | Executed `decapod 0.204.0` lift-and-shift ETL migration (`Closes #9`): migrated 36 tables (4,926 source rows -> 1,008 exported rows; 3,918 ephemeral broker-read rows / ~1,675,259 bytes reclaimed; 8 active + 1 archived tasks) from `2,846,720`-byte `decapod.db` (`sha256:806260e2c6de89105ba526e6ef39def74761b7e53954c146a7ba778792fb524b`) into bare sidecar (`170,785` bytes live, 38 `refs/decapod/*` refs pushed to private `alexhraber/alexhraber.github.io.decapod`), verified with zero row/SHA-256 mismatches and intact pre-v1 backup | 2026-12-26 |

## Deployment Topology
- **Hosting**: GitHub Pages serving static build output from `master` at `https://alexhraber.github.io/`.
- **External static assets**: Google Fonts (`Barlow Condensed`, `DM Sans`, `IBM Plex Mono`) with system fallback stacks (`Display Fallback`, `system-ui`, `ui-monospace`).
- **Rollback strategy**: Revert the commit on `master`; GitHub Pages automatically redeploys the prior static build.

## Risks and Mitigations
| Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|
| Liquid `nil != empty` quirk on missing markers | Low | Medium | Explicitly initialize every parsed variable/array before conditional `split` |
| Mobile horizontal overflow or cramped header | Medium | Medium | Stack mobile header under `720px`, set `overflow-x: clip`, and verify in headless Chrome screenshots |
| Marker drift between `alexhraber` and `alexhraber.github.io` | Medium | High | Keep parser contract documented in [INTERFACES.md](./INTERFACES.md) and update both repos in lockstep |

<!-- decapod:codebase-contract:start -->

## Codebase Contract Snapshot

- Core modules (0): none detected
- Plugin/extension modules (0): none detected
- Build manifests (0): none detected
<!-- decapod:codebase-contract:end -->

<!-- decapod:codebase-attestation:start -->

## Codebase Attestation

- Repository signal fingerprint: `43e87af9211eaeb35b6ddbc63fcaf205325e707d3cb33543d5c3deede60cc9cc`
- Significant implementation surfaces: `.github/` (2 files), `README.md/` (1 files), `assets/` (3 files), `scripts/` (1 files)
- Refreshed from the current codebase by `decapod rpc --op specs.refresh`
<!-- decapod:codebase-attestation:end -->
