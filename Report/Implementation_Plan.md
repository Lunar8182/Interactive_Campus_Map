# Documentation & Code Commenting Implementation Plan

This document records the implementation plan executed on `colin_branch` to document the Interactive Campus Map codebase and produce the Markdown documentation suite in `Report/`.

---

## 1. Branch & Verification Strategy

- **Working Branch (`colin_branch`)**: Local `colin_branch` was rebased onto `main` (`40fe52b`), allowing Git to automatically skip the already-merged PR #2 commit (`225019d` / `a6ed5a5`). As a result, `colin_branch` shares the exact same commit history as `main` and includes all latest features (`BuildingFloorWidget`, multi-school U-M support, 7-day class schedule timeline, and EMU 2026–2027 catalog search).
- **Push Note**: Because `origin/colin_branch` still points to the pre-rebase `225019d` commit, push changes from `colin_branch` using:
  ```bash
  git push --force-with-lease origin colin_branch
  ```
- **Verification Policy (No Vite Execution)**: Vite (`vite`, `npm run dev`, `npm run build`, `npm run preview`) is intentionally **not** run in this workspace; soundness on Vite will be verified after pushing `colin_branch`. Non-Vite verification uses Node's built-in test runner (`node --test src/data/emu/buildingFloors.test.js`) and syntax checks (`node --check`).

---

## 2. Phase 1 — Codebase Commenting (Prior to Code Listing)

Before generating `Report/Code_Listing.md`, add clear programmer-facing documentation across all repo-owned source files without altering runtime behavior:

1. **Application Shell & Styling**:
   - `my-react-app/frontend_map/index.html`
   - `my-react-app/frontend_map/vite.config.js`
   - `my-react-app/frontend_map/src/main.jsx`
   - `my-react-app/frontend_map/src/index.css`
   - `my-react-app/frontend_map/src/App.css`
2. **Core Application & UI Components**:
   - `my-react-app/frontend_map/src/App.jsx` — Firebase bootstrap, ArcGIS WebMap/FeatureLayer helpers, schedule normalization/migration, state hooks, lifecycle effects, action handlers, and JSX layout/modals.
   - `my-react-app/frontend_map/src/components/ClassScheduleTimeline.jsx` — Time parsers, overlap column layout algorithm, grid construction, and detail view.
   - `my-react-app/frontend_map/src/components/BuildingFloorWidget.jsx` — Floor stack rendering and active room highlighting.
3. **School Data Modules**:
   - `my-react-app/frontend_map/src/data/index.js` & `schools.js`
   - EMU domain modules under `src/data/emu/` (`index.js`, `school.js`, `locations.js`, `attractions.js`, `events.js`, `buildingFloors.js`, `buildingFloors.test.js`)
   - U-M domain modules under `src/data/umich/` (`index.js`, `school.js`, `locations.js`, `attractions.js`)
4. **Catalog Pipeline & Infrastructure Configs**:
   - `scripts/fetch-emu-classes.mjs`
   - `firestore.rules` and `.github/workflows/firebase-hosting-merge.yml`
   - *(JSON files such as `package.json`, `firebase.json`, `firestore.indexes.json`, `scripts/emu-buildings.json`, and `public/data/*.json` are kept strictly comment-free to preserve valid JSON.)*

---

## 3. Phase 2 — `Report/` Documentation Deliverables

All documentation files are authored in GitHub-Flavored Markdown (`.md`) inside `Report/`:

| Deliverable | Path | Purpose & Key Contents |
| :--- | :--- | :--- |
| **User Manual** | `Report/User_Manual.md` | Plain-English, time-ordered walkthrough of every app workflow, beginning with Sign In / Sign Up vs. Guest Mode persistence warnings. |
| **Implementation Manual** | `Report/Implementation_Manual.md` | Workshopped Problem Statement, Client & Firebase/ArcGIS System Requirements, Conceptual Design tied to problem tenets, Functional Requirements, Implementation & **Implementation Blame** (crediting Josh, Chase Kowalsky, Colin/`colinhart2004`, William Wright, and `EliBailey8979`), and Application Programs with repo-only module call map + Mermaid Control Chart. |
| **User Interface Design** | `Report/UI_Design.md` | Visual identity, palette tokens, responsive split-pane layout, timeline/floor widget anatomy, overlays, and modals. |
| **Implementation Plan** | `Report/Implementation_Plan.md` | This execution, branching, commenting, and verification plan. |
| **Code Listing** | `Report/Code_Listing.md` | Annotated listing of commented repo files plus schema & sample records for generated catalog JSON dumps. |
| **Sample Output** | `Report/Sample_Output.md` | Observed unit test/syntax check outputs, catalog index metrics, Firestore schemas, and UI state walkthroughs. |

---

## 4. Phase 3 — Verification & Audit

1. Execute `node --test my-react-app/frontend_map/src/data/emu/buildingFloors.test.js` and `node --check` on all `.js`/`.mjs` modules.
2. Confirm `Report/Code_Listing.md` is generated after all codebase comments are finalized.
3. Audit `Report/Implementation_Manual.md` to confirm:
   - The Application Programs section strictly excludes third-party library imports and includes a complete Control Chart.
   - Implementation Blame accurately reflects `git log` / `git blame` plus Josh's handmade ArcGIS campus building overlay / ArcGIS API integration / initial substantial commit layout and Chase Kowalsky's Firebase architecture + GitHub CI/CD setup.
4. Inspect `git status` on `colin_branch` before handing off for final push (`git push --force-with-lease origin colin_branch`) and Vite verification.
