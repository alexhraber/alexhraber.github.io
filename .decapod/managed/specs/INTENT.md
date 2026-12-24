# Intent

## Product Outcome
`alexhraber.github.io` is Alex H. Raber's personal GitHub Pages site, built automatically by Jekyll directly from the synced `README.md` content source (`alexhraber/alexhraber`).

It presents a static editorial site with an optional ASCII hover effect, highlighting:
- **Hero & Telemetry**: Display typography, positioning bio, direct links to Decapod Labs, Bible Within Reach, and the published résumé PDF, paired with the green ASCII portrait and 4-column track-record telemetry band.
- **Building Now (`#work`)**: Symmetric 2×2 desktop grid of flagship cards for **Decapod**, **Memoria**, **Darkmatter**, and the **Bible Within Reach** ministry (`biblewithinreach.app`), collapsing cleanly to 1 column on narrow viewports with defensive `min-width: 0` grid containment and corrected `@alexhraber` Twitter/X card metadata.
- **Open Source (`#opensource`)**: Architectural 2-column grid of active open-source projects (Amnion, Pincher, Dactyl, Flowhawk, Kait, Tensors to Consciousness, Builddeck, Qwenputer for macOS).
- **Career (`#career`)**: Chronological career ledger featuring Buildkite (Founding FDE), EverOps (Forward Deployed Staff Engineering Manager) with inset Embedded Enterprise Mandates (Coinbase, Zendesk, Metromile, AutoGrid), Sock Finance (Backend Architect), Fonality (DevOps Engineer), and U.S. Navy (IT Communications Watch Officer, USS Curtis Wilbur).
- **Selected Research (`#research`)**, **Toolkit (`#toolkit`)**, and **Contact Footer (`#contact`)**.

## Scope
| Area | In Scope | Proof Surface |
|---|---|---|
| Jekyll template (`index.html`) | Parse all `profile:*` markers from `README.md`, emit semantic HTML + OG/Twitter metadata + inline SVG favicon | Local Liquid verification + headless Chrome desktop/mobile screenshots |
| Visual system (`assets/profile/site.css`) | Dark green editorial design (`Barlow Condensed`, `DM Sans`, `IBM Plex Mono`), flagship cards, career ledger & inset client grid, responsive desktop/mobile layout | Desktop (1440px) & mobile (500px) visual review |
| Synced content (`README.md`) | Exact mirror of `alexhraber/alexhraber` `README.md` | Diff parity check against `alexhraber` |

## Constraints
- **Stock GitHub Pages Jekyll compatibility**: Use only built-in Liquid 4.0 filters and `include_relative` (zero custom plugins or npm build chains).
- **Optional motion**: Pointer hover sends gentle waves through both ASCII views while keeping their glyphs visible at the cursor. The artwork stays static for touch and reduced-motion users and remains readable and selectable with JavaScript disabled.
- **Favicon**: The green star and dark green background match the homepage palette.
- **Single-source parity**: Content originates from `alexhraber/alexhraber` `README.md` via `.github/workflows/profile-readme-pr.yml`.
- **Responsive fidelity**: Zero horizontal overflow across desktop (1440px) and mobile (390px–500px) viewports.
- **Visual polish**: Use green highlights, portrait lighting, and subtle shadows to distinguish surfaces and interactive states while preserving the homepage’s layout, copy, and typography. Show equivalent emphasis for keyboard focus, with stationary cards when reduced motion is requested.

## Acceptance Criteria
- [x] All `profile:*` markers from `README.md` parse cleanly without Liquid `nil != empty` edge-case bugs.
- [x] Desktop and mobile viewports render cleanly with zero horizontal overflow and balanced action bars.
- [x] The homepage and ASCII artwork render with JavaScript disabled. The hover effect uses browser APIs without external runtime dependencies.
- [ ] `decapod validate` passes on the committed candidate.

<!-- decapod:declared-capabilities:start -->

## Declared Capability Surfaces

These declarations select authoring and proof obligations; they do not attest implemented runtime guarantees.

- `background-processing`
- `infrastructure-management`
- `public-api`

<!-- decapod:declared-capabilities:end -->

<!-- decapod:codebase-contract:start -->

## Codebase Contract Snapshot

- Tracked significant codebase files: 7 across `.github/` (2), `README.md/` (1), `assets/` (3), `scripts/` (1)
- Core modules: 0 | Workflows: 2 | Integration targets: 0
<!-- decapod:codebase-contract:end -->

<!-- decapod:codebase-attestation:start -->

## Codebase Attestation

- Repository signal fingerprint: `5b5ca6ca300a69564668ee878aa140c835cf622171910913a8fb44f970433a34`
- Significant implementation surfaces: `.github/` (2 files), `README.md/` (1 files), `assets/` (3 files), `scripts/` (1 files)
- Refreshed from the current codebase by `decapod rpc --op specs.refresh`
<!-- decapod:codebase-attestation:end -->
