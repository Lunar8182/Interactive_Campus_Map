# Interactive Campus Map — Implementation Manual

---

## 1. Problem Statement

**Original Draft:**
> *"There is no unified, user-friendly way for an EMU student currently to centralize their class schedules, map, campus events, and campus attraction information in one place. This app attempts to be this centralized location."*

**Workshopped Problem Statement:**
> University students—starting with Eastern Michigan University (EMU) and extending to neighboring institutions such as the University of Michigan (U-M)—currently navigate a fragmented ecosystem of disconnected university tools: course registration portals (Ellucian Banner) for class schedules, static PDFs or generic maps for campus buildings, disparate social feeds for student events and dining hours, and external sites for local landmarks and campus services. This fragmentation forces constant context-switching, obscures the spatial relationship between where a student needs to be and when, and creates unnecessary friction for new and returning students alike.
>
> **The Interactive Campus Map Portal** addresses this gap by providing a single, unified, user-friendly web application that centralizes live interactive campus mapping, official semester class scheduling with room-level floor visualization, community-moderated campus events, dining and essential service directories, regional attractions, and real-time student chat in one cohesive workspace.

### Core Tenets Derived from the Problem Statement
1. **Centralization ("One Place"):** Consolidate academic schedules, spatial campus navigation, events, dining, attractions, services, and peer chat into one unified interface.
2. **User-Friendliness & Low Friction:** Provide immediate guest usability alongside optional email/password persistence, clear plain-English controls, and playful engagement (Swoop Campus Guide & XP leveling).
3. **Spatial-Temporal Awareness:** Pair every schedule block, event, dining venue, POI, and attraction directly with live interactive map coordinates, building popups, and floor indicators.
4. **Extensibility:** Structure campus data cleanly so additional campuses and universities can be onboarded onto the same shared map and UI shell.

---

## 2. System Requirements

### 2.1 Client Website Requirements
- **Web Browser:** Modern evergreen desktop or mobile browser (Chrome, Edge, Firefox, or Safari) with ES2020+ JavaScript support, CSS Grid/Flexbox, and WebGL/Canvas enabled for ArcGIS Maps SDK for JavaScript (`4.30`).
- **Optional Browser APIs:** Web Speech API (`window.speechSynthesis`) for Swoop Buddy voice synthesis (gracefully ignored if unavailable).
- **Network Connectivity (Runtime):** HTTPS access to:
  - Firebase Hosting (`emumap-c36a9.web.app`), Firebase Auth, and Cloud Firestore.
  - ArcGIS Online (`js.arcgis.com/4.30/` CDN, WebMap portal item `bf9349e436fd4cdca9f01a2b94390f81`, and U-M `FeatureServer`).
  - Tailwind CSS Play CDN (`cdn.tailwindcss.com`) and external event cover imagery (e.g., Unsplash / Wikimedia Commons).
- **Local Development / Build Environment (Developers):**
  - Node.js (v18+ / v20+ LTS recommended; uses built-in `node:test` and native `fetch`) and `npm`.
  - Dependencies declared in [my-react-app/frontend_map/package.json](file:///Users/colinhart/COSC482W/Interactive_Campus_Map/my-react-app/frontend_map/package.json): `react` (`^19.2.8`), `react-dom` (`^19.2.8`), `firebase` (`^13.3.0`), `lucide-react` (`^1.72.0`), `vite` (`^8.3.0`), `@vitejs/plugin-react` (`^6.1.1`), and `oxlint` (`^1.81.0`).

### 2.2 Server / Backend-as-a-Service (Firebase & External Services) Requirements
Because the application uses a **serverless Backend-as-a-Service (BaaS)** architecture rather than a custom Node/SQL backend server, hosting, authentication, and real-time persistence run on Google Firebase paired with ArcGIS Online:

- **Firebase Project (`emumap-c36a9`):** Configured via [firebase.json](file:///Users/colinhart/COSC482W/Interactive_Campus_Map/firebase.json) and `.firebaserc`.
- **Firebase Authentication:**
  - **Anonymous Auth** enabled for zero-friction guest browsing (`signInAnonymously`).
  - **Email/Password Auth** enabled for persistent student accounts (`createUserWithEmailAndPassword`, `signInWithEmailAndPassword`, `updateProfile`, `signOut`).
- **Cloud Firestore:**
  - Real-time NoSQL document database configured with [firestore.rules](file:///Users/colinhart/COSC482W/Interactive_Campus_Map/firestore.rules) (`allow read, write: if request.auth != null;`) and [firestore.indexes.json](file:///Users/colinhart/COSC482W/Interactive_Campus_Map/firestore.indexes.json).
  - Stores per-user profiles under `/artifacts/emu-campus-portal/users/{uid}/profile/student_data` and per-school public collections under `/artifacts/emu-campus-portal/public/data/{collection}`.
- **Firebase Hosting & CI/CD:**
  - Serves static Vite production output (`my-react-app/frontend_map/dist`) with SPA rewrite rules (`**` -> `/index.html`).
  - Automated deployments on pull requests and `main` merges via GitHub Actions workflows (`.github/workflows/firebase-hosting-merge.yml` and `.github/workflows/firebase-hosting-pull-request.yml`) authenticated via `FIREBASE_SERVICE_ACCOUNT_EMUMAP_C36A9`.
- **ArcGIS Online GIS Services:**
  - Hosts EMU's handmade WebMap (`bf9349e436fd4cdca9f01a2b94390f81`) and U-M's `UM_Building_Footprints` FeatureServer (`services1.arcgis.com`).
- **Offline Catalog Sync Source (Build-Time / Periodic):**
  - Network access to EMU's Ellucian Banner 9 `StudentRegistrationSsb` endpoint (`bannerweb.oci.emich.edu`) when running `npm run sync:classes` ([fetch-emu-classes.mjs](file:///Users/colinhart/COSC482W/Interactive_Campus_Map/scripts/fetch-emu-classes.mjs)).

---

## 3. Conceptual Design

The application follows a **Split-Pane Spatial Workspace** paired with a **Registry-Driven Multi-School Data Layer**:

1. **Always-Visible 50/50 Split-Pane Layout:**
   - The left pane acts as the student's **Task & Discovery Console** (`Events`, `Food`, `Classes`, `Attractions`, `POIs`, `Chats`, `REQUESTS`), while the right pane keeps the **Interactive ArcGIS Campus Map** anchored in view at all times (`md:w-1/2`).
   - *Tie to Problem Statement:* Directly eliminates context switching between a schedule/event app and a separate map tab; clicking **Locate** on any item immediately animates the adjacent map without losing the user's current list or scroll position.
2. **Unified Top Navigation & Context Switchers:**
   - A single persistent header holds the **School Selector**, **Campus Selector**, **Module Tabs**, **Auth Status**, and **XP/Level Progress**.
   - *Tie to Problem Statement:* Keeps all university resources one click apart and enforces a consistent, predictable mental model across institutions and campuses.
3. **Zero-Friction Guest Entry with Optional Account Sync:**
   - On launch, `App.jsx` automatically establishes an anonymous Firebase Auth session so Firestore security rules permit live browsing of events and chats right away, while clearly separating guest sessions from email/password accounts that persist schedules and XP across devices.
   - *Tie to Problem Statement:* Lowers the barrier to entry ("user-friendly") so students can evaluate the map and catalog immediately before committing to account creation.
4. **Static Pre-Compiled Course Catalog + Local Client Filtering:**
   - Rather than scraping Banner live in the browser (which fails due to CORS and session-cookie constraints), `scripts/fetch-emu-classes.mjs` pre-fetches and normalizes all sections into static term JSON files (`public/data/classes-202710.json`, `classes-202720.json`) indexed by `catalog-index.json` and enriched with coordinates from `scripts/emu-buildings.json`.
   - *Tie to Problem Statement:* Delivers instant sub-second search across 6,280 total sections (Fall 2026 + Winter 2027) and maps every physical class directly to campus building coordinates and floor diagrams (`BuildingFloorWidget`).
5. **Modular School Data Registry (`src/data/`):**
   - `SCHOOLS` and `SCHOOL_DATA` decouple university-specific assets (ArcGIS layers, coordinates, aliases, dining, POIs, attractions, seed events, and floor parsers) from `App.jsx` presentation logic.
   - *Tie to Problem Statement:* Preserves a unified UI while allowing new campuses (such as U-M Ann Arbor, Dearborn, and Flint) to plug into the same shared map and portal components.

---

## 4. Functional Requirements

Derived directly from the current operational behavior of the application:

- **FR-1 Authentication & Session Modes:**
  - The system shall establish an anonymous Firebase session automatically on load for guest browsing.
  - The system shall allow users to create an email/password student account (capturing Name, Major, Email, Password `>= 6` chars) or sign in to an existing account, syncing `studentProfile` state with Firestore, and sign out back to a guest session.
- **FR-2 Multi-School & Multi-Campus Navigation:**
  - The system shall allow switching between configured schools (`EMU`, `U-M`) and campuses (`Main Campus`, `West Campus`; `Ann Arbor`, `Dearborn`, `Flint`), dynamically updating map extent/zoom, active ArcGIS `FeatureLayer` visibility, scoped Firestore collections, and left-pane lists.
- **FR-3 Interactive ArcGIS Map & Locate Beacon:**
  - The system shall render a shared ArcGIS `MapView` supporting pan, zoom, and feature click popups.
  - Any **Locate** action shall resolve the target against visible ArcGIS `FeatureLayer` attributes (using `locationAliases` and `locationQueryReplacements`), fall back to `verifiedCoordinates` or item `(lng, lat)`, fly to the target (`900ms`), open an info popup, and optionally trigger a 3-second auto-hiding blinking screen-space beacon.
- **FR-4 Class Catalog Search & Manual Schedule Entry:**
  - When a school defines `catalog.indexUrl`, the system shall lazy-load `catalog-index.json` and per-term section JSONs and filter sections by course ID, CRN, title, or building name (minimum 2 characters, up to 20 results).
  - The system shall allow manual course entry (Course, Building / `Online` / `TBA`, optional Room, Days/Time) and prevent duplicate CRN additions within the same term, awarding `+15 XP` per added class.
- **FR-5 7-Day Schedule Timeline, Persistence & Floor Diagram:**
  - The system shall store schedules independently per school and per academic term (`savedSchedulesBySchool[schoolId][term]`), migrating legacy `savedClasses` and `savedSchedulesByTerm` Firestore formats automatically.
  - `ClassScheduleTimeline` shall parse both structured `meetings` arrays and legacy free-text times, resolve overlapping blocks into side-by-side columns (`computeDayLayout`), highlight the current day and time ("now" line), separate unscheduled Online Async/TBA courses, offer a `Timeline | List` view toggle, and render `BuildingFloorWidget` when an on-campus class with a room number is selected.
- **FR-6 Campus Events & Google Calendar Integration:**
  - The system shall load school-scoped public events in real time from Firestore (seeding defaults if empty), display event details in a modal, allow one-click Google Calendar template export, and toggle event attendance (`Attend?` / `You're attending!`) with live Firestore `attendingCount` updates and one-time `+25 XP` rewards (`claimedXpEventIds`).
- **FR-7 Community Event Request Moderation Queue:**
  - Users shall be able to submit new event proposals via the **Create Event** modal into the school's `event_requests` Firestore collection.
  - Any user in the **REQUESTS** tab shall be able to locate, decline (delete), or approve (`+30 XP`, move to live `events` collection) pending requests.
- **FR-8 Dining, Regional Attractions & Campus POIs:**
  - The system shall display campus-filtered Dining (`Food`) and Service (`POIs`) cards with hours, payment/contact details, and **Locate** actions.
  - The **Attractions** tab shall provide regional sub-tabs (`Campus` / `Ypsi` for EMU; `Ann Arbor` for U-M), plot interactive `GraphicsLayer` markers, and synchronize card selection with map marker clicks and the 3-second blinking beacon.
- **FR-9 Real-Time Campus Chats:**
  - The system shall stream school-scoped chat messages from Firestore, filter them across `#General`, `#FreeFood`, `#StudyGroup`, and `#GameDay` channels, auto-scroll to newest messages, and award `+5 XP` per sent message.
- **FR-10 Gamification, Swoop Campus Guide & Utility Features:**
  - The system shall track `xp` and `level`, automatically leveling up at every `100 XP` threshold with toast and Swoop announcements.
  - Swoop Campus Guide shall cycle school-specific tips on click and support Web Speech voice synthesis toggled either on the widget or in Portal Settings.
  - The **Destroy** header button shall play a non-destructive 2.8-second meteorite and screen-shake animation.

---

## 5. Implementation & Implementation Blame

### 5.1 Technical Implementation Overview
- **Frontend Stack:** React 19 SPA compiled by Vite (`src/main.jsx` -> `src/App.jsx`), styled with Tailwind CSS utility classes + custom EMU CSS variables/keyframes (`src/App.css`, `src/index.css`).
- **ArcGIS Integration:** Loaded asynchronously from `https://js.arcgis.com/4.30/` via RequireJS AMD (`window.require`). `App.jsx` maintains imperative refs (`mapViewRef`, `webMapRef`, `esriModulesRef`, `attractionsLayerRef`, `schoolLayersBySchoolRef`, `selectedMapConfigRef`) so React re-renders do not tear down the WebGL map instance.
- **Firestore Schema (`/artifacts/emu-campus-portal/...`):**
  - Private profile: `/artifacts/emu-campus-portal/users/{uid}/profile/student_data`
  - Public school collections (EMU / U-M):
    - `public/data/events` & `events_umich`
    - `public/data/event_requests` & `event_requests_umich`
    - `public/data/campus_chats` & `campus_chats_umich`
- **Banner SSB Catalog Pipeline (`scripts/fetch-emu-classes.mjs`):** Uses a custom `CookieJar` to persist Banner session cookies between `/term/search` and paginated `/searchResults/searchResults` calls, decodes HTML entities, formats `MTWRFSU` days and 12-hour times, resolves building codes via `scripts/emu-buildings.json`, and emits `catalog-index.json` + `classes-<term>.json`.

### 5.2 Implementation Blame (Git History & Team Contributions)

Attribution below combines verified repository commit/blame history (`git log` / `git blame` from `d5f6033` through `40fe52b`) with team architectural roles:

| Contributor | Features & Modules Owned | Key Commits / Evidence |
| :--- | :--- | :--- |
| **Josh** | • Created the **original, handmade ArcGIS map overlay** for EMU campus buildings (`WebMap` portal item `bf9349e436fd4cdca9f01a2b94390f81`).<br>• Configured the **ArcGIS JS API (`4.30`) integration** (`WebMap`, `MapView`, popups, and locate behavior) to work with the React portal.<br>• Created the **initial website layout** delivered in the first substantial codebase commit (`a1f24a3`). | Handcrafted ArcGIS WebMap `bf9349e436fd4cdca9f01a2b94390f81`, initial portal UI & ArcGIS integration landed in `a1f24a3` |
| **Chase Kowalsky** | • **Configured and set up the Firebase architecture**: project `emumap-c36a9` (`.firebaserc`, `firebase.json`), Firebase Auth, Cloud Firestore rules (`firestore.rules`) & indexes (`firestore.indexes.json`), and Firebase Hosting.<br>• **Configured GitHub CI/CD integrations**: `.github/workflows/firebase-hosting-merge.yml` & `firebase-hosting-pull-request.yml`.<br>• Initial repository & React setup, Firebase dependency wiring, title/favicon branding, CSS fixes, building alias tuning for map lookup, README setup docs, and early portal refinements. | `d5f6033`, `6d3801b`, `a1f24a3`, `8dea4ab`, `f76a948`, `87e871f`, `5aec220`, `4870ff7`, `07bc246`, `5634ffe`, `0439de4` (`git blame`: 1,691 lines in `App.jsx`, 103 lines in `App.css`) |
| **Colin / `colinhart2004`** | • Built the **EMU 2026–2027 Banner SSB class catalog pipeline** (`scripts/fetch-emu-classes.mjs`, `scripts/emu-buildings.json`, `public/data/catalog-index.json`, `classes-202710.json`, `classes-202720.json`) and catalog search UI.<br>• Overhauled the class schedule into the **7-day weekly timeline** (`ClassScheduleTimeline.jsx`, `computeDayLayout`, `buildTimelineSchedule`).<br>• Built the **Campus / Ypsi Attractions switcher**, `GraphicsLayer` pins, map locate integration, and **3-second auto-hiding blinking beacon** (`App.jsx`, `App.css`, `attractions.js`).<br>• Implemented **separate per-term schedule tracking** (Fall 2026 vs. Winter 2027) and legacy Firestore schedule migration (`#2`). | `1cc20b5`, `d26e795`, `5ab0e63`, `342f72c`, `f86f01e`, `77b5a53`, `a6ed5a5` (`git blame`: 650 lines in `App.jsx`, 583 lines in `ClassScheduleTimeline.jsx`, 487 lines in `fetch-emu-classes.mjs`, 179 lines in `emu/attractions.js`, 77 lines in `App.css`) |
| **William Wright** | • Implemented **`BuildingFloorWidget.jsx`**, **`buildingFloors.js`**, and the 10-case **`buildingFloors.test.js`** suite.<br>• Added optional room input to manual class entry and wired room floor diagrams into `ClassScheduleTimeline` detail cards.<br>• Simplified floor widget label display and fixed sticky header `isolate` / `z-index` layering behind the schedule days header. | `a19a21f`, `4cd7b13`, `3fe6abd` (`git blame`: 219 lines in `buildingFloors.js`, 121 lines in `ClassScheduleTimeline.jsx`, 69 lines in `BuildingFloorWidget.jsx`, 37 lines in `App.jsx`) |
| **`EliBailey8979`** | • Designed and implemented **multi-school capabilities** and added **University of Michigan** (`Ann Arbor`, `Dearborn`, `Flint` campuses, U-M `FeatureLayer`, dining, POIs, Ann Arbor attractions).<br>• Refactored hardcoded EMU data out of `App.jsx` into `src/data/index.js`, `schools.js`, `src/data/emu/*`, and `src/data/umich/*`, and generalized per-school schedules (`savedSchedulesBySchool`), events, requests, chats, and shared ArcGIS layer toggling. | `40fe52b` (`git blame`: 747 lines in `App.jsx`, 249 lines in `emu/locations.js`, full `src/data/umich/*` & `src/data/schools.js` / `index.js`) |

---

## 6. Application Programs (Repo-Internal Modules Only)

> **Scope Note:** In accordance with project specifications, this section documents **only modules owned inside this repository**. External third-party libraries (`react`, `react-dom`, `firebase/*`, `lucide-react`, ArcGIS JS SDK AMD modules, Tailwind CDN, and Node built-ins) are intentionally omitted.

### 6.1 Repo-Internal Module Calling & Import Matrix

| Caller / Source Module | Calls / Imports / Loads (Repo-Internal Only) | Purpose |
| :--- | :--- | :--- |
| `my-react-app/frontend_map/index.html` | `src/main.jsx` (via `<script type="module">`) | Bootstraps the client SPA inside `#root`. |
| `my-react-app/frontend_map/src/main.jsx` | `src/index.css`, `src/App.jsx` (`App`) | Applies global CSS reset and mounts `<App />`. |
| `my-react-app/frontend_map/src/App.jsx` | `src/App.css`, `src/components/ClassScheduleTimeline.jsx` (`ClassScheduleTimeline`), `src/data/index.js` (`SCHOOL_DATA`, `SCHOOLS`), `public/data/catalog-index.json` (via `fetch`), `public/data/classes-202710.json` & `public/data/classes-202720.json` (via `fetch`) | Orchestrates header, school/campus state, ArcGIS map helpers (`createSharedSchoolMap`, `setActiveSchoolLayers`, `configureSchoolMap`), schedule normalization (`normalizeSchedulesByTerm`, `normalizeSchedulesBySchool`, `flattenSchedulesByTerm`), event/chat/auth handlers, and renders `<ClassScheduleTimeline />`. Passes `SCHOOL_DATA[id].parseRoomFloor` down as a callback prop. |
| `my-react-app/frontend_map/src/components/ClassScheduleTimeline.jsx` | `src/components/BuildingFloorWidget.jsx` (`BuildingFloorWidget`), invokes `parseRoomFloor` (from `src/data/emu/buildingFloors.js` via `App.jsx` prop) and callbacks `onLocateClass` / `onRemoveClass` (in `App.jsx`) | Runs `buildTimelineSchedule` -> `computeDayLayout`, `parseTimeToMinutes`, `parseLegacyTimeString`, `formatHourLabel`, `getLocationBadge`, and renders `<BuildingFloorWidget />` for selected on-campus rooms. |
| `my-react-app/frontend_map/src/components/BuildingFloorWidget.jsx` | Invokes `parseRoomFloor` prop (resolved to `src/data/emu/buildingFloors.js:parseRoomFloor`) | Computes active floor and renders vertical floor stack diagram. |
| `my-react-app/frontend_map/src/data/index.js` | `src/data/emu/index.js` (`DATA`), `src/data/umich/index.js` (`DATA`), `src/data/schools.js` (`SCHOOLS`) | Aggregates `SCHOOL_DATA` map and re-exports `SCHOOLS`. |
| `my-react-app/frontend_map/src/data/schools.js` | `src/data/emu/school.js` (`EMU_SCHOOL`), `src/data/umich/school.js` (`UMICH_SCHOOL`) | Exports ordered `SCHOOLS` configuration array. |
| `my-react-app/frontend_map/src/data/emu/index.js` | `src/data/emu/attractions.js`, `src/data/emu/buildingFloors.js` (`parseRoomFloor`), `src/data/emu/locations.js`, `src/data/emu/events.js` | Bundles all EMU domain datasets into `DATA`. |
| `my-react-app/frontend_map/src/data/emu/buildingFloors.js` | Internal helpers: `parseRoomFloor` -> `getBuildingFloorConfig`, `formatFloorLabel` | Resolves EMU building names/aliases and room strings to floor stacks. |
| `my-react-app/frontend_map/src/data/umich/index.js` | `src/data/umich/attractions.js`, `src/data/umich/locations.js` | Bundles U-M domain datasets into `DATA`. |
| `my-react-app/frontend_map/package.json` (`sync:classes`) | `scripts/fetch-emu-classes.mjs` | Runs the EMU catalog sync CLI script. |
| `scripts/fetch-emu-classes.mjs` | Reads `scripts/emu-buildings.json`; writes `public/data/catalog-index.json`, `public/data/classes-202710.json`, `public/data/classes-202720.json` | Offline ETL pipeline running `main()` -> `parseArgs`, `fetchAvailableTerms`, `fetchTermSections`, `normalizeSection`, `CookieJar`, `fetchWithRetry`, `formatDays`, `format12HourTime`, `decodeHtmlEntities`. |
| `my-react-app/frontend_map/src/data/emu/buildingFloors.test.js` | `src/data/emu/buildingFloors.js` (`BUILDING_FLOORS`, `getBuildingFloorConfig`, `parseRoomFloor`), reads `scripts/emu-buildings.json` | Offline unit tests validating floor coverage and room parsing rules. |

### 6.2 Control Chart (Procedure Calling Regimen)

```mermaid
flowchart TD
    %% Runtime SPA Control Flow
    HTML["index.html"] --> MAIN["src/main.jsx"]
    MAIN --> CSS1["src/index.css"]
    MAIN --> APP["src/App.jsx (App)"]
    APP --> CSS2["src/App.css"]
    APP --> DATAIDX["src/data/index.js"]

    %% Data Registry Tree
    DATAIDX --> SCHOOLS["src/data/schools.js"]
    SCHOOLS --> EMUSCH["src/data/emu/school.js"]
    SCHOOLS --> UMSCH["src/data/umich/school.js"]
    DATAIDX --> EMUIDX["src/data/emu/index.js"]
    DATAIDX --> UMIDX["src/data/umich/index.js"]
    EMUIDX --> EMUATTR["src/data/emu/attractions.js"]
    EMUIDX --> EMULOC["src/data/emu/locations.js"]
    EMUIDX --> EMUEV["src/data/emu/events.js"]
    EMUIDX --> FLOORS["src/data/emu/buildingFloors.js"]
    UMIDX --> UMATTR["src/data/umich/attractions.js"]
    UMIDX --> UMLOC["src/data/umich/locations.js"]

    %% Internal App.jsx Procedures -> UI Components & Static Data
    APP -->|"createSharedSchoolMap / configureSchoolMap / setActiveSchoolLayers"| DATAIDX
    APP -->|"fetch(catalog.indexUrl)"| CATIDX["public/data/catalog-index.json"]
    APP -->|"fetch(term.file)"| CATDATA["public/data/classes-202710.json / 202720.json"]
    APP -->|"renders + passes parseRoomFloor, onLocateClass, onRemoveClass"| TIMELINE["src/components/ClassScheduleTimeline.jsx"]
    TIMELINE -->|"buildTimelineSchedule -> computeDayLayout, parseTimeToMinutes, parseLegacyTimeString"| TIMELINE
    TIMELINE -->|"renders + passes parseRoomFloor"| FLOORWID["src/components/BuildingFloorWidget.jsx"]
    FLOORWID -->|"calls parseRoomFloor -> getBuildingFloorConfig, formatFloorLabel"| FLOORS
    TIMELINE -->|"onLocateClass -> handleLocateItem"| APP
    TIMELINE -->|"onRemoveClass -> handleRemoveClass -> persistTermSchedules"| APP

    %% Offline Data Pipeline & Test Regimen
    PKG["package.json (sync:classes)"] --> FETCH["scripts/fetch-emu-classes.mjs (main)"]
    FETCH -->|"reads building map"| BLDGS["scripts/emu-buildings.json"]
    FETCH -->|"writes"| CATIDX
    FETCH -->|"writes"| CATDATA
    TEST["src/data/emu/buildingFloors.test.js"] -->|"tests"| FLOORS
    TEST -->|"cross-checks campus buildings"| BLDGS
```

#### Procedure Calling Regimen Summary

1. **Startup Regimen:** `index.html` loads `src/main.jsx`, which mounts `App` (`src/App.jsx`). `App` reads `SCHOOLS` and `SCHOOL_DATA` from `src/data/index.js`, initializes map layers via `createSharedSchoolMap` -> `configureSchoolMap` -> `setActiveSchoolLayers`, and runs guest/profile/public Firestore listeners.
2. **Navigation & Locate Regimen:** Header events invoke `handleSchoolChange` (calling `getDefaultEventLocation`, `setActiveSchoolLayers`, `clearBlinkMarker`) or `handleCampusChange`; tab **Locate** buttons invoke `handleLocateItem` or `handleLocateAttraction` -> `handleLocateItem` -> `triggerBlinkAtPoint`.
3. **Class Schedule Regimen:** Opening `Classes` triggers `fetch` against `public/data/catalog-index.json` and `public/data/classes-*.json`. Adding or removing a class calls `handleAddCatalogSection` / `handleAddClass` / `handleRemoveClass` -> `persistTermSchedules` (calling `flattenSchedulesByTerm`) and `awardXP`. `App` renders `ClassScheduleTimeline`, which runs `buildTimelineSchedule` (`parseTimeToMinutes`, `parseLegacyTimeString`, `computeDayLayout`) and delegates room visualization to `BuildingFloorWidget` -> `parseRoomFloor` (`getBuildingFloorConfig`, `formatFloorLabel`).
4. **Events & Chat Regimen:** Event cards dispatch `handleToggleAttending` (`getEventProfileKey`, `awardXP`), `addToGoogleCalendar`, and `handleCreateEventSubmit`; the moderation queue dispatches `handleApproveRequest` (`awardXP`) and `handleDeclineRequest`; the chat bar dispatches `handleSendChat` (`awardXP`).
5. **Offline Build & Verification Regimen:** `scripts/fetch-emu-classes.mjs` (`main`) reads `scripts/emu-buildings.json`, invokes `fetchAvailableTerms` -> `fetchTermSections` -> `normalizeSection`, and emits `public/data/catalog-index.json` and `public/data/classes-*.json`. Separately, `buildingFloors.test.js` cross-validates `buildingFloors.js` against `scripts/emu-buildings.json`.
