# MCU Archive

A frontend-only, privacy-first **Marvel Cinematic Universe (MCU)** archive focused strictly on **official MCU movies and verified live-action series**, featuring a release/chronological timeline, character encyclopedia, and personal watch tracker built with **React**, **Vite**, **JavaScript**, **HTML5**, **CSS3**, and **Lucide React**.

## Features

- **Focused Official MCU Catalogue (`2026-12-22`):** `70` official MCU titles (`68` Released, `2` Upcoming) — `40` theatrical movies (`39` released, `1` upcoming) and `30` verified live-action series (`29` released across Disney+ & *The Defenders Saga*, `1` upcoming). Animated productions, Special Presentations, shorts/One-Shots, disputed series, and non-MCU franchises are excluded.
- **5-Link Floating Navigation:** `Home`, `Movies & Series`, `Timeline`, `Characters`, and `My Progress`, paired with expandable Search, 7-Theme selector, and Spoiler-Safe toggle.
- **Dedicated Movies & Series Catalogue (`#/collection`):** Filterable poster grid with quick chips for `All Titles`, `MCU Movies`, `Live-Action Series`, watch status, phase, search, and sorting.
- **Two Distinct Timeline Modes (`#/timeline`):**
  - **Release Order** grouped by phase (`Phase One`–`Phase Six` + `The Defenders Saga`).
  - **Chronological Story Order** (`70/70` mapped) with explicit `Approx`, `Disputed`, and `Multiverse` accuracy badges.
- **Personal Watch Tracker & The Archive Milestone (`#/progress`):**
  - Dynamic statistics (`Total Movies & Series`, `Watched`, `Remaining`, `Completion Percentage`), Saga & format breakdowns (`MCU Movies`, `Live-Action Series`), clickable Phase Completion, Continue Watching, and Undo toast for bulk actions.
  - **The Archive Milestone:** Read-only achievement panel tracking `First Chapter` (`1`), `Hero in Training` (`10`), `Universe Explorer` (`25`), `Saga Master` (`50`), `MCU Legend` (`100`, future milestone), and `Complete Archive` (all released titles). Never counts upcoming titles and never modifies watch progress.
  - Unified **Favorites** hub for Movies, Live-Action Series, and Characters.
- **MCU Character Encyclopedia (`#/characters`):** `36` verified on-screen characters with portrait grid cards, role filters (`Heroes`, `Villains`, `Supporting Characters`, `Cosmic Characters`, `Favorites`), affiliation/appearance-type/phase filters, and detailed modals separating **Movies Featuring** and **Live-Action Series Featuring** plus released-only watch progress.
- **Airtight Spoiler-Safe Mode:** Hides bios, recaps, affiliations, debuts, status, and appearance lists across cards, modals, and search.
- **7 Themes:** `Cinema Dark`, `Cinema Light`, `Stark Tech`, `First Avenger`, `Web-Slinger`, `Wakanda Forever`, and `Gamma Green`.
- **100% Local & Private:** Versioned `localStorage` persistence (`3.0.0`) with safe non-destructive migration, validated JSON Export/Import, and confirmed destructive resets. No backend, database, accounts, API keys, or tracking.

## Getting Started

```bash
npm install
npm run dev        # Start local development server
npm run check:data # Validate official MCU movies, live-action series, chronology & characters
npm run build      # Build production bundle into dist/
npm run preview    # Preview the compiled production build locally
```

## Documentation

- See [PROJECT_STATUS.md](PROJECT_STATUS.md) for phase-by-phase progress history.
- See [FINAL_QA_REPORT.md](FINAL_QA_REPORT.md) for full test, data verification, responsive, and asset review results.

## Disclaimer

MCU Archive is an independent, unofficial fan-made project. It is not affiliated with, endorsed by, or sponsored by Marvel Studios, Disney, or any related company. All respective trademarks and copyrights belong to their owners.
