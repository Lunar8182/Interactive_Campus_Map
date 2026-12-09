# Interactive Campus Map — Implementation Plan & Blame

This document serves as the project's **Implementation Plan**, detailing the phased development roadmap and **Implementation Blame** (who designed, configured, and implemented each component and feature of the Interactive Campus Map). Attribution is derived from repository `git log` and `git blame` history (`d5f6033` through `1cfb247`), paired with documented team architecture responsibilities for the ArcGIS campus map modeling, initial website layout, and Firebase/GitHub CI/CD setup.

---

## 1. Implementation Blame (Contributor Ownership Matrix)

| Contributor | Role & Features Implemented | Primary Files & Modules Owned | Git Commit & `git blame` Evidence |
| :--- | :--- | :--- | :--- |
| **Joshua Sell** | • **Handmade ArcGIS Campus Map Modeling:** Modeled and built the original, handmade ArcGIS map overlay for Eastern Michigan University campus buildings (`WebMap` portal item `bf9349e436fd4cdca9f01a2b94390f81`).<br>• **ArcGIS API Integration:** Configured the ArcGIS Maps SDK for JavaScript (`4.30`) AMD loader, `WebMap`, `MapView`, feature popups, and campus locate navigation inside the React application.<br>• **Initial Website Layout:** Designed and created the original split-pane portal layout and core UI structure delivered in the first substantial codebase commit (`a1f24a3`). | ArcGIS Online WebMap `bf9349e436fd4cdca9f01a2b94390f81`; initial split-pane UI & ArcGIS integration in `my-react-app/frontend_map/src/App.jsx` & `App.css` | Initial substantial site commit `a1f24a3` (2026-11-12) |
| **Chase Kowalsky** | • **Firebase Architecture Setup:** Configured and provisioned the Firebase backend (`emumap-c36a9`), including `.firebaserc`, `firebase.json` SPA Hosting rewrites, Firebase Authentication, Cloud Firestore security rules (`firestore.rules`), and composite index configuration (`firestore.indexes.json`).<br>• **GitHub CI/CD Integrations:** Configured automated build-and-deploy pipelines for pull request previews and `main` branch production releases via GitHub Actions.<br>• **Project Setup & Core Refinements:** Initialized the repository and Vite React scaffold, wired the `firebase` npm dependency, added page title/favicon branding, fixed layout CSS, refined ArcGIS building search aliases (`07bc246`), documented setup instructions in `README.md`, and updated portal components. | `.firebaserc`, `firebase.json`, `firestore.rules`, `firestore.indexes.json`, `.github/workflows/firebase-hosting-merge.yml`, `.github/workflows/firebase-hosting-pull-request.yml`, `README.md`, `package.json`, `my-react-app/frontend_map/index.html`, `src/index.css`, `src/App.jsx`, `src/App.css` | Commits `d5f6033`, `6d3801b`, `a1f24a3`, `f9b5f8b`, `8dea4ab`, `f76a948`, `6d4f9fe`, `87e871f`, `5aec220`, `4870ff7`, `07bc246`, `5634ffe`, `0439de4` (`git blame`: 1,691 lines in `App.jsx`, 103 lines in `App.css`) |
| **Colin Hart** | • **EMU 2026–2027 Class Catalog Pipeline & Search UI:** Built the Ellucian Banner 9 SSB ETL script (`fetch-emu-classes.mjs`), building coordinate lookup table (`emu-buildings.json`), static term JSON datasets (`catalog-index.json`, `classes-202710.json`, `classes-202720.json`), and live course search UI.<br>• **7-Day Weekly Schedule Timeline:** Overhauled the schedule section into `ClassScheduleTimeline.jsx` with structured/legacy time parsing, side-by-side overlap packing (`computeDayLayout`), "now" indicator, Timeline/List toggle, and Unscheduled Async/TBA list.<br>• **Attractions Switcher & Blinking Beacon:** Implemented Campus/Ypsi regional attraction switching, interactive ArcGIS `GraphicsLayer` pins, map hit-testing, and the 3-second auto-hiding blinking screen-space beacon.<br>• **Per-Term Schedule Persistence:** Separated Fall 2026 (`202710`) and Winter 2027 (`202720`) schedules per account with automatic legacy Firestore schema migration. | `scripts/fetch-emu-classes.mjs`, `scripts/emu-buildings.json`, `my-react-app/frontend_map/public/data/*.json`, `src/components/ClassScheduleTimeline.jsx`, `src/data/emu/attractions.js`, `src/App.jsx`, `src/App.css` | Commits `1cc20b5`, `d26e795`, `5ab0e63`, `342f72c`, `f86f01e`, `77b5a53`, `a6ed5a5` (`git blame`: 650 lines in `App.jsx`, 583 lines in `ClassScheduleTimeline.jsx`, 487 lines in `fetch-emu-classes.mjs`, 179 lines in `emu/attractions.js`, 77 lines in `App.css`) |
| **William Wright** | • **Building Floor Widget & Room Parser:** Implemented `BuildingFloorWidget.jsx`, the canonical EMU building floor configuration and room-number parser (`buildingFloors.js`), and the 10-case `buildingFloors.test.js` unit test suite.<br>• **Optional Room Input & Detail Drawer Wiring:** Added the optional Room field to manual class entry and connected room floor diagrams inside `ClassScheduleTimeline` detail cards.<br>• **UI & Layering Polish:** Simplified widget display text (`4cd7b13`) and fixed CSS `isolate` / `z-index` layering so class blocks and the red "now" line scroll cleanly behind the sticky day headers (`3fe6abd`). | `src/components/BuildingFloorWidget.jsx`, `src/data/emu/buildingFloors.js`, `src/data/emu/buildingFloors.test.js`, `src/components/ClassScheduleTimeline.jsx`, `src/App.jsx` | Commits `a19a21f`, `4cd7b13`, `3fe6abd` (`git blame`: 219 lines in `buildingFloors.js`, 121 lines in `ClassScheduleTimeline.jsx`, 69 lines in `BuildingFloorWidget.jsx`, 37 lines in `App.jsx`) |
| **Eli Bailey** | • **Multi-School Architecture:** Refactored hardcoded EMU data out of `App.jsx` into a registry-driven `src/data/` architecture (`schools.js`, `index.js`, `src/data/emu/*`, `src/data/umich/*`).<br>• **University of Michigan Support:** Added U-M (`Ann Arbor`, `Dearborn`, `Flint` campuses), U-M Building Footprints ArcGIS `FeatureLayer`, dining venues, POIs, and Ann Arbor attractions.<br>• **Washtenaw Community College (WCC) Support & Scraper:** Added WCC (`Main Campus`) without ArcGIS building models (`src/data/wcc/*`, `events_wcc` / `event_requests_wcc` / `campus_chats_wcc`), external `catalogResources` and `sourceUrl` links, enrollment status badges, `emptyStateMessage` support in `ClassScheduleTimeline.jsx`, the Playwright-based Ellucian Experience catalog scraper (`fetch-wcc-classes.mjs`), unit tests (`fetch-wcc-classes.test.mjs`), and Winter 2027 static catalog (`1,434` sections).<br>• **Shared Map & Isolated Persistence:** Built `createSharedSchoolMap`, `setActiveSchoolLayers`, and `configureSchoolMap` in `App.jsx`, and generalized per-school schedules (`savedSchedulesBySchool`), events, requests, and chats. | `src/data/index.js`, `src/data/schools.js`, `src/data/emu/{index,school,locations,events}.js`, `src/data/umich/{index,school,locations,attractions}.js`, `src/data/wcc/{index,school}.js`, `my-react-app/frontend_map/public/data/wcc/*.json`, `scripts/fetch-wcc-classes.mjs`, `scripts/fetch-wcc-classes.test.mjs`, `package.json`, `src/components/ClassScheduleTimeline.jsx`, `src/App.jsx`, `index.html` | Commits `40fe52b`, `a4228aa` (`git blame`: 768 lines in `App.jsx`, 604 lines in `fetch-wcc-classes.mjs`, 77 lines in `fetch-wcc-classes.test.mjs`, 249 lines in `emu/locations.js`, 152 lines in `wcc/index.js`, 41 lines in `wcc/school.js`, 7 lines in `package.json`, 4 lines in `ClassScheduleTimeline.jsx`, full `src/data/umich/*`, `src/data/schools.js` & `index.js`) |
| **Mark Word** | • **Class-to-Class Routing & Travel Time Estimation:** Implemented an integrated Class Routes feature that utilizes existing saved semester schedules and campus building coordinates to estimate walking and driving distances and travel times using the Haversine formula and transportation-specific adjustment factors.<br>• **Google Maps JavaScript API Integration:** Developed an interactive Google Maps visualization with campus building markers, automatic map bounds adjustment, asynchronous API loading, and external Google Maps directions links.<br>• **Schedule Conflict & Travel Feasibility Detection:** Implemented chronological class pairing, weekday selection, walking/driving mode switching, available transition time calculations, overlapping class detection, and warnings when estimated travel time exceeds the available break between classes.<br>• **Existing Schedule UI Integration:** Integrated a Class Routes toggle directly into the existing class schedule panel, reusing `ClassScheduleTimeline` schedule parsing while preserving existing ArcGIS functionality, Firebase persistence, and semester-specific class schedules. | `src/App.jsx`, `src/components/ClassRoutes.jsx`, `src/components/ClassLocationMap.jsx`, `src/components/googleRouting.mjs`, `my-react-app/frontend_map/.gitignore` | Commits `54bd883`, `1c78ae2` (`git blame`: 44 lines in `ClassRoutes.jsx`, 42 lines in `ClassLocationMap.jsx`, 19 lines in `googleRouting.mjs`, 241 lines in `App.jsx` including JSX wrapper re-indentation / ~18 net functional lines) |

---

## 2. Chronological Implementation Plan & Project Phases

### Phase 1: Repository Initialization & React Scaffolding (Oct 1 – Oct 15, 2026)
- **Owner:** Chase Kowalsky (`d5f6033`, `6d3801b`)
- **Deliverables:**
  - Created repository structure and initial `README.md`.
  - Bootstrapped the Vite + React SPA configuration (`package.json`, `vite.config.js`, `index.html`, `src/main.jsx`).

### Phase 2: Initial Portal Layout, Handmade ArcGIS Map & Firebase/CI-CD Foundation (Nov 12 – Nov 19, 2026)
- **Owners:** Joshua Sell & Chase Kowalsky
- **Commits:** `a1f24a3`, `f9b5f8b`, `8dea4ab`, `f76a948`, `6d4f9fe`, `87e871f`, `5aec220`, `4870ff7`, `07bc246`, `5634ffe`, `0439de4`
- **Deliverables:**
  - Established the 50/50 split-pane layout (`Events`, `Food`, `Classes`, `Attractions`, `POIs`, `Chats`, `REQUESTS`, Swoop Buddy, XP leveling, and modals).
  - Connected Josh's handmade EMU campus WebMap (`bf9349e436fd4cdca9f01a2b94390f81`) via ArcGIS JS SDK `4.30` and tuned `App.jsx` building aliases so **Locate** resolves campus buildings reliably.
  - Provisioned Firebase project `emumap-c36a9` (Auth, Firestore rules/indexes, Hosting) and wired GitHub Actions workflows for automatic PR preview channels and live `main` deployments.

### Phase 3: Course Catalog Pipeline, 7-Day Timeline, Attractions & Term Schedules (Nov 27, 2026)
- **Owner:** Colin Hart (`1cc20b5`, `d26e795`, `5ab0e63`, `342f72c`, `f86f01e`, `77b5a53`, `a6ed5a5`)
- **Deliverables:**
  - Built `scripts/fetch-emu-classes.mjs` and `scripts/emu-buildings.json` to harvest Fall 2026 (`3,174` sections) and Winter 2027 (`3,106` sections) from Banner SSB with `0` unmapped buildings, paired with live course search in `App.jsx`.
  - Replaced the flat class list with `ClassScheduleTimeline.jsx` (7-day hourly grid, overlap packing, Timeline/List toggle, Async/TBA list).
  - Expanded Attractions with a Campus/Ypsi switcher, `GraphicsLayer` markers, map click hit-testing, and a 3-second auto-hiding blinking locate beacon.
  - Added per-term schedule tracking (`202710` vs. `202720`) per account with backward-compatible Firestore migration.

### Phase 4: Room Floor Visualization & Timeline Polish (Dec 2 – Dec 3, 2026)
- **Owner:** William Wright (`a19a21f`, `4cd7b13`, `3fe6abd`)
- **Deliverables:**
  - Created `buildingFloors.js` (23 EMU campus buildings, alias lookup, and room-number parsing) and `buildingFloors.test.js` (10 unit tests).
  - Built `BuildingFloorWidget.jsx` and integrated it into the `ClassScheduleTimeline` selected-class detail card alongside optional Room input in `App.jsx`.
  - Simplified floor widget display text and fixed sticky day header stacking (`isolate` + `z-index` layering).

### Phase 5: Multi-School Capabilities, U-M & WCC Integration (Dec 3, 2026)
- **Owner:** Eli Bailey (`40fe52b`, `a4228aa`)
- **Deliverables:**
  - Extracted school-specific data into `src/data/schools.js`, `src/data/index.js`, `src/data/emu/*`, and `src/data/umich/*`.
  - Added University of Michigan (`Ann Arbor`, `Dearborn`, `Flint`), dynamic `FeatureLayer` visibility switching on the shared ArcGIS `WebMap`, U-M dining/POIs/Ann Arbor attractions, and school-namespaced Firestore collections and `savedSchedulesBySchool`.
  - Added Washtenaw Community College (`src/data/wcc/*`) without dedicated ArcGIS building models, including dining/POI/Nearby Ann Arbor attraction coordinates, official `sourceUrl` and `catalogResources` links, enrollment status badges, `scripts/fetch-wcc-classes.mjs` (Playwright scraper + 5-case test suite `fetch-wcc-classes.test.mjs`), and Winter 2027 catalog JSON (`1,434` sections).

### Phase 6: Class-to-Class Travel Planning & Routing Integration (Dec 7, 2026)
- **Owner:** Mark Word (`54bd883`, `1c78ae2`)
- **Deliverables:**
  - Built `ClassRoutes.jsx` (chronological weekday meeting pairing, Haversine + detour travel time estimation, overlap/late-arrival flagging, and external Google Maps directions links).
  - Built `ClassLocationMap.jsx` and `googleRouting.mjs` for optional, lazily loaded Google Maps JavaScript API building markers with graceful fallback when `VITE_GOOGLE_MAPS_API_KEY` is unconfigured.
  - Integrated the EMU `Class Routes` toggle into `App.jsx` alongside `ClassScheduleTimeline.jsx` and added `.env.local` / `.env.*.local` entries to `my-react-app/frontend_map/.gitignore`.

---

## 3. Feature-to-Owner Quick Reference

| Application Feature | Primary Owner(s) |
| :--- | :--- |
| Handmade EMU Campus ArcGIS Map Overlay (`bf9349e436fd4cdca9f01a2b94390f81`) | Josh |
| ArcGIS JS SDK (`4.30`) Integration & Initial Portal Layout | Josh, Chase (alias/CSS fixes) |
| Firebase Architecture (Auth, Firestore Rules/Indexes, Hosting) | Chase |
| GitHub Actions CI/CD Workflows (`merge` & `pull_request`) | Chase |
| Events, Requests Queue, Food, POIs, Chats, XP, Swoop Buddy, Destroy Easter Egg | Josh (initial layout), Chase (refinements), Eli  (multi-school scoping) |
| EMU Banner SSB Catalog Pipeline & Live Course Search | Colin |
| 7-Day Weekly Class Schedule Timeline & Per-Term Tracking | Colin, William (z-index fix) |
| Attractions Switcher (`Campus` / `Ypsi`) & 3s Blinking Map Beacon | Colin |
| Building Floor Widget (`BuildingFloorWidget`) & Room Parser (`buildingFloors.js`) | William |
| Multi-School Registry & University of Michigan (`Ann Arbor`, `Dearborn`, `Flint`) | Eli |
| Washtenaw Community College (WCC) Onboarding & Ellucian Experience Scraper | Eli |
| Class Routes (Travel Time Estimation, Google Map Locations & Directions) | Mark |
