# DATA_SOURCES.md — Internal Provenance & Scope Documentation

> **Private development file.** Do NOT import, render, or link this document or its internal reference URLs on the public website.

**Last updated:** 2026-12-22  
**Catalogue reference date:** 2026-12-22  
**Schema version:** `3.0.0` (Phase 9)

---

## 1. Content Scope Policy (Phase 9)

Included in `src/data/titles.js`:
1. Officially released and officially announced **MCU theatrical films** (`40` total: `39` Released, `1` Upcoming).
2. **Live-action series** with verified official integration into MCU continuity (`30` total: `29` Released, `1` Upcoming):
   - **16** Marvel Studios live-action Disney+ series seasons (`WandaVision` through `VisionQuest`, plus `Daredevil: Born Again` S1–S2 Released and S3 Upcoming).
   - **13** seasons of *The Defenders Saga* (`Daredevil` S1–S3, `Jessica Jones` S1–S3, `Luke Cage` S1–S2, `Iron Fist` S1–S2, `The Defenders` S1, `The Punisher` S1–S2) — officially placed on the Disney+ MCU Sacred Timeline in 2024 and directly continued in *Echo*, *Spider-Man: No Way Home*, *Daredevil: Born Again*, and *Spider-Man: Brand New Day*.

**Total eligible titles:** `70` (`68` Released, `2` Upcoming)

---

## 2. Excluded Content & Rationale

Removed during Phase 9 cleanup to keep the archive strictly focused on official MCU movies and verified live-action series:

| Excluded Group | Count | Reason |
|---|---:|---|
| Animated Marvel series (`What If...?` S1–S3, `Your Friendly Neighborhood Spider-Man` S1, `Eyes of Wakanda`, `Marvel Zombies`, `I Am Groot`) | 7 | Animated content excluded by Phase 9 scope. |
| Shorts / One-Shots (`The Consultant`, `A Funny Thing Happened on the Way to Thor's Hammer`, `Item 47`, `Agent Carter` One-Shot, `All Hail the King`, `Team Thor`, etc.) | 7 | Short-form productions excluded by Phase 9 scope. |
| Special Presentations (`Werewolf by Night`, `The Guardians of the Galaxy Holiday Special`, `The Punisher: One Last Kill`) | 3 | Special Presentations excluded by Phase 9 scope. |
| *Agent Carter* (Seasons 1–2) | 2 | Excluded per Phase 9 disputed/unclear continuity rule: unlike *The Defenders Saga*, Marvel Studios has not added *Agent Carter* S1–S2 to the Disney+ MCU Sacred Timeline tab, and it overlaps with the earlier *Agent Carter* One-Shot. |
| Non-MCU / Legacy / Sony / Fox titles (`multiverseTitles.js` deleted) | 35 | Standalone Sony, Fox X-Men, Blade, Raimi/Webb Spider-Man, and legacy productions outside official MCU continuity. |

---

## 3. Release Date Conventions & Primary Sources

- **Format:** ISO 8601 (`YYYY-MM-DD`) in `releaseDate` for confirmed dates; `null` with `displayDate` / `announcedWindow` for unconfirmed exact day (`Daredevil: Born Again (Season 3)` — `March 2027`).
- **Market convention:** Original US theatrical premiere date (movies) or official US Disney+/Netflix streaming premiere date (live-action series).
- **Upcoming titles (excluded from watched completion):**
  - `Daredevil: Born Again (Season 3)` — `March 2027` (`releaseDate: null`, exact day unconfirmed)
  - `Avengers: Secret Wars` — `2027-12-17` (confirmed US theatrical release date)
- **Verification source priority:**
  1. Official Marvel announcements and website (`marvel.com`)
  2. Official Walt Disney Company / Disney+ press releases and Sacred Timeline listings
  3. Official Marvel Studios social/presentation announcements
  4. Reputable entertainment trade outlets only when primary schedule details require confirmation (no random fan lists used as sole truth)

---

## 4. Character Dataset (`src/data/characters.js`)

- **Total entries:** `36` verified on-screen characters (`hero`: 18, `cosmic`: 9, `supporting`: 7, `villain`: 2).
- Every `firstAppearance` and `appearances[]` entry strictly references a valid ID in `src/data/titles.js`.
- Animated-only, comic-only, speculative, and excluded-title-only appearances have been removed.
- All biographies and title synopses are written in original wording.

---

## 5. Visual Assets & Licensing Review Status

| Asset | Location | Source / Generation | License / Verification Status |
|---|---|---|---|
| Hero atmospheric backdrop | `src/assets/hero-backdrop.jpg` (`448 KB`) | Original AI-generated abstract obsidian/crimson/gold artwork created for this project (no official logos, characters, or copyrighted stills). | Internal AI-generated asset. Verify terms of the generating platform before commercial redistribution; no third-party copyrighted poster reproduced. |
| Movie & series poster tiles | `src/components/PosterFallback.jsx` | Original deterministic CSS/typographic monogram artwork keyed by title & phase. | Original project code/CSS — zero external poster downloads or hotlinking. |
| Character portrait tiles | `src/components/CharacterArtwork.jsx` | Original deterministic CSS/typographic monogram artwork keyed by character initials & category. | Original project code/CSS — zero external portrait downloads or hotlinking. |
| UI Icons | `lucide-react` npm package | Open-source Lucide icon set (`ISC` license). | Licensed for redistribution with package notice. |
| Web Fonts | `index.html` (`Inter`, `Manrope`, `Space Grotesk`, `JetBrains Mono`) | Google Fonts stylesheet (`OFL` fonts). | Loaded from Google Fonts CDN; verify offline/self-hosting preference if deploying in restricted environments. |
| Trademarks & Titles | Text metadata in `src/data/` | Factual movie/series titles, character names, and release dates. | Respective trademarks/copyrights belong to Marvel Studios, The Walt Disney Company, and their owners. Fan-made archive disclaimer does not replace formal trademark/copyright clearance for commercial use. |

---

## 6. No External Reference Site Links

- No design-reference websites, inspiration links, or copied layout/CSS/copy from third-party sites are included in the public UI.
- No analytics, tracking beacons, backend APIs, or paid image APIs exist in the application.
