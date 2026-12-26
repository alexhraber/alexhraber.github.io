# Operations

## Operational Readiness Checklist
- [x] Repository owner defined (`alexhraber`).
- [x] Static Jekyll template, CSS/PDF assets, and README marker parsing verified on every PR (`scripts/check_site.py` via `[proof.commands]`).
- [x] Inbound profile README sync PR workflow serialized with GitHub Actions concurrency lock (`.github/workflows/profile-readme-pr.yml`).
- [x] Decapod control-plane state migrated from legacy SQLite `decapod.db` to private Memoria Git sidecar (`alexhraber/alexhraber.github.io.decapod`) using `decapod 0.204.0`.
- [x] Rollback backup retained locally with verified SHA-256 parity (`.decapod/data/decapod.db.pre-v1-backup`).
- [x] Root checkout isolation maintained (`INV-ROOT-ISOLATION`: zero commits or dirty files on root `master`).

## Deployment Model
`alexhraber.github.io` is a static GitHub Pages Jekyll site (`product_type = "documentation_or_site"`). There is no runtime application server, database daemon, or container workload in production:
- **Site publication**: Merging a validated PR to `master` triggers GitHub Pages' stock Jekyll build, compiling `index.html` and `_includes/profile-portrait.html` against synced `README.md` and publishing to `https://alexhraber.github.io/`.
- **Inbound profile sync**: `.github/workflows/profile-readme-pr.yml` triggers when `alexhraber/alexhraber` pushes to `sync-profile-readme`, opening or updating a reviewable PR into `master`.
- **Decapod state plane**: Configured in `.decapod/config.toml` as `[repo].backend = "local"` with `[state] backend = "sidecar"`, `suffix = ".decapod"`, `remote_url = "https://github.com/alexhraber/alexhraber.github.io.decapod.git"`, and `private_only = true`.

## Decapod v0.204.0 Lift-and-Shift ETL Cutover Receipt (`#9`)
- **Tooling**: Host `decapod 0.204.0` (`/opt/homebrew/bin/decapod`).
- **Source SQLite DB**: `/Users/arx/src/alexhraber.github.io/.decapod/data/decapod.db` (`2,846,720` bytes; `sha256:806260e2c6de89105ba526e6ef39def74761b7e53954c146a7ba778792fb524b`).
- **Pre-v1 Backup**: `/Users/arx/src/alexhraber.github.io/.decapod/data/decapod.db.pre-v1-backup` (`backup_sha256_intact: true`, identical SHA-256).
- **Parity & Reclamation**: `36` tables migrated and verified (`verified_ok: true`, `row_count_mismatches: []`, `sha256_mismatches: []`); `4,926` source rows -> `1,008` exported rows; `3,918` ephemeral broker-read rows reclaimed (`~1,675,259` bytes est.); `8` active tasks migrated, `1` completed task archived, `0` approvals, `0` knowledge entries, `0` Plane-4 witness rows migrated.
- **Live Sidecar Store**: Bare Git repo at `/Users/arx/src/alexhraber.github.io.decapod` (`170,785` bytes live disk footprint vs `2,846,720` bytes legacy SQLite), pushed via explicit `refs/decapod/*:refs/decapod/*` (`38` refs) to verified private remote `https://github.com/alexhraber/alexhraber.github.io.decapod` (`isPrivate: true`).
- **Zero-Recurrence Guarantee**: Post-cutover `decapod state status` reports `physical_state_backend = "sidecar"` and `legacy_sqlite_bytes = null`; `decapod.db` is never recreated during normal Decapod operations or `decapod validate`.

## Service Level Objectives
| SLI | SLO Target | Measurement Window | Owner |
|---|---|---|---|
| Static site availability | Managed by GitHub Pages | 30d | `alexhraber` |
| Static site check pass rate (`site-static`) | 100% on `master` | Per PR | `alexhraber` |
| Pages Jekyll build success | 100% on `master` merges | Per merge | `alexhraber` |
| Sidecar state parity (`decapod state verify`) | 0 row / SHA-256 mismatches | Per cutover / audit | `alexhraber` |

## Monitoring & Health Checks
- **Static contract check**: `python3 scripts/check_site.py` (enforced via `[proof.commands]`).
- **Control-plane state check**: `decapod state status --format json` and `decapod state verify --format json` confirm sidecar health, remote CAS lease operation, and absence of legacy `decapod.db`.
- **Sidecar privacy check**: `gh repo view alexhraber/alexhraber.github.io.decapod --json isPrivate` must always return `true`.
- **Pages deployment health**: GitHub Pages `pages-build-deployment` workflow status and live HTTP 200 verification at `https://alexhraber.github.io/`.

## Incident Response & Rollback Strategy
- **Site rendering or Liquid regression**: Revert the offending merge commit on `master` via standard PR; GitHub Pages automatically redeploys the prior static build.
- **Sidecar push/ref safety**: Always push `refs/decapod/*:refs/decapod/*` (never `--all`) to a newly provisioned sidecar remote before running any `decapod` command so `fetch_control_refs` (`git fetch --prune`) cannot prune local refs against an empty remote.
- **Emergency state rollback**: `.decapod/data/decapod.db.pre-v1-backup` preserves the exact pre-cutover SQLite database (`sha256:806260e2c6de89105ba526e6ef39def74761b7e53954c146a7ba778792fb524b`) on the local host if rollback to SQLite were ever required.

## Capacity Planning & Logging
- **Capacity**: Static HTML, CSS, progressive-enhancement JS, and PDF assets stay well under GitHub Pages size limits; bare sidecar compresses migrated operational tables to `170,785` bytes (`~94.0%` smaller than the `2,846,720`-byte SQLite store).
- **Logging**: Build and workflow logs reside in GitHub Actions / GitHub Pages deployment logs; local Decapod traces reside in `.decapod/data/state-traces.jsonl` (gitignored runtime ephemeral).

## Secrets Management
| Secret | Source | Rotation | Consumer |
|---|---|---|---|
| `GITHUB_TOKEN` | Ephemeral GitHub Actions token | Per workflow run | `.github/workflows/profile-readme-pr.yml` |
| Sidecar SSH / GitHub auth | Host SSH key / `gh` CLI credentials | Host-managed | `alexhraber/alexhraber.github.io.decapod` (private) |

## Security Testing & Compliance
| Test Type | Cadence | Tooling |
|---|---|---|
| Jekyll template, asset & marker integrity | Each PR | `scripts/check_site.py` |
| Governance, proof & spec validation | Each PR | `decapod validate` / `.github/workflows/decapod-validate.yml` |
| Sidecar repository privacy enforcement | Cutover & periodic audit | `gh repo view ... --json isPrivate` (`private_only = true`) |

## Pre-Promotion Security Checklist
- [x] `scripts/check_site.py` verifies valid HTML/Liquid structure, local assets, and README marker parsing.
- [x] `alexhraber/alexhraber.github.io.decapod` verified `isPrivate: true` and configured with `private_only = true`.
- [x] `decapod validate` passes on the exact candidate commit before PR creation.
- [x] No secrets committed to tracked repository files or living specs.

<!-- decapod:capability-overlay:background-processing:start -->

Generated capability obligations: `background-processing` is declared for this project. These are decisions and proof requirements, not claims of implemented behavior. Resolve each against project source and tests; record unsupported or non-applicable mechanisms explicitly.

## Background Processing Operations Overlay

### Queue Visibility
- Queue depth, processing rate, and latency MUST be monitored
- If a dead-letter queue exists, define visibility and alerting obligations for it
- Worker health and processing rate metrics required

### Shutdown Behavior
- Graceful shutdown: stop accepting new work, finish current job
- Drain behavior and timeout MUST be selected for the deployment
- Termination and requeue behavior MUST be selected and proven for the deployment

### Worker Health
- Worker liveness and readiness probes
- Queue depth alerts for backpressure detection
- Processing latency percentiles (p50, p95, p99)
<!-- decapod:capability-overlay:background-processing:end -->

<!-- decapod:codebase-contract:start -->

## Codebase Contract Snapshot

- Operational/deployment/workflow surfaces (2): `.github/workflows/decapod-validate.yml`, `.github/workflows/profile-readme-pr.yml`
<!-- decapod:codebase-contract:end -->

<!-- decapod:codebase-attestation:start -->

## Codebase Attestation

- Repository signal fingerprint: `43e87af9211eaeb35b6ddbc63fcaf205325e707d3cb33543d5c3deede60cc9cc`
- Significant implementation surfaces: `.github/` (2 files), `README.md/` (1 files), `assets/` (3 files), `scripts/` (1 files)
- Refreshed from the current codebase by `decapod rpc --op specs.refresh`
<!-- decapod:codebase-attestation:end -->
