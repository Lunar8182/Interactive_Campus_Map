# Interactive Campus Map — Implementation Manual

---

## 1. Problem Statement

> University students—starting with Eastern Michigan University (EMU) and extending to neighboring institutions such as the University of Michigan (U-M) and Washtenaw Community College (WCC)—currently navigate a fragmented ecosystem of disconnected university tools: course registration portals (Ellucian Banner / Ellucian Experience) for class schedules, static PDFs or generic maps for campus buildings, disparate social feeds for student events and dining hours, and external sites for local landmarks and campus services. This fragmentation forces constant context-switching, obscures the spatial relationship between where a student needs to be and at what time. This creates unnecessary friction for new and returning students alike.
>
> **The Interactive Campus Map Portal** addresses this gap by providing a single, unified, user-friendly web application that centralizes live interactive campus mapping, official semester class scheduling with room-level floor visualization, community-moderated campus events, dining and essential service directories, regional attractions, and real-time student chat in one cohesive workspace.

### Core Motivations 
1. **Centralization ("One Place"):** Consolidate academic schedules, spatial campus navigation, events, dining, attractions, services, and peer chat into one unified interface.
2. **User-Friendliness & Low Friction:** Provide immediate guest usability alongside optional email/password persistence, clear plain-English controls, and playful engagement (Swoop Campus Guide & XP leveling).
3. **Spatial-Temporal Awareness:** Pair every schedule block, event, dining venue, POI, and attraction directly with live interactive map coordinates, building popups, floor indicators, and class-to-class outdoor travel time estimates between consecutive meetings.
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
  - Optional Google Maps JavaScript API (`maps.googleapis.com/maps/api/js`) for Class Routes building markers and Google Maps Directions URLs (`www.google.com/maps/dir/?api=1`) for external navigation.
- **Local Development / Build Environment (Developers):**
  - Node.js (v18+ / v20+ LTS recommended; uses built-in `node:test` and native `fetch`) and `npm`.
  - Dependencies declared in my-react-app/frontend_map/package.json: `react` (`^19.2.8`), `react-dom` (`^19.2.8`), `firebase` (`^13.3.0`), `lucide-react` (`^1.72.0`), `vite` (`^8.3.0`), `@vitejs/plugin-react` (`^6.1.1`), and `oxlint` (`^1.81.0`).
  - Root `package.json` `devDependencies` for offline WCC catalog scraping: `playwright` (`^1.65.2`), with scripts `setup:wcc-scraper`, `sync:wcc-classes`, and `test:wcc-classes`.
  - Optional environment variable in `my-react-app/frontend_map/.env.local` (ignored by git via `.gitignore`, never committed): `VITE_GOOGLE_MAPS_API_KEY` for the optional Class Routes Google Map preview. Because Vite embeds `VITE_*` variables into the client bundle, restrict the key by website referrer and API; it is not a server-side secret, and no Google Routes API subscription or new npm dependency is required.

### 2.2 Server / Backend-as-a-Service (Firebase & External Services) Requirements
Because the application uses a **serverless Backend-as-a-Service (BaaS)** architecture rather than a custom Node/SQL backend server, hosting, authentication, and real-time persistence run on Google Firebase paired with ArcGIS Online:

- **Firebase Project (`emumap-c36a9`):** Configured via `firebase.json` and `.firebaserc`.
- **Firebase Authentication:**
  - **Anonymous Auth** enabled for zero-friction guest browsing (`signInAnonymously`).
  - **Email/Password Auth** enabled for persistent student accounts (`createUserWithEmailAndPassword`, `signInWithEmailAndPassword`, `updateProfile`, `signOut`).
- **Cloud Firestore:**
  - Real-time NoSQL document database configured with firestore.rules (`allow read, write: if request.auth != null;`) and firestore.indexes.json.
  - Stores per-user profiles under `/artifacts/emu-campus-portal/users/{uid}/profile/student_data` and per-school public collections under `/artifacts/emu-campus-portal/public/data/{collection}`.
- **Firebase Hosting & CI/CD:**
  - Serves static Vite production output (`my-react-app/frontend_map/dist`) with SPA rewrite rules (`**` -> `/index.html`).
  - Automated deployments on pull requests and `main` merges via GitHub Actions workflows (`.github/workflows/firebase-hosting-merge.yml` and `.github/workflows/firebase-hosting-pull-request.yml`) authenticated via `FIREBASE_SERVICE_ACCOUNT_EMUMAP_C36A9`.
- **ArcGIS Online GIS Services:**
  - Hosts EMU's handmade WebMap (`bf9349e436fd4cdca9f01a2b94390f81`) and U-M's `UM_Building_Footprints` FeatureServer (`services1.arcgis.com`). WCC currently uses `featureLayers: []` without dedicated ArcGIS campus building models, relying on campus coordinates and official `sourceUrl` links.
- **Offline Catalog Sync Source (Build-Time / Periodic):**
  - Network access to EMU's Ellucian Banner 9 `StudentRegistrationSsb` endpoint (`bannerweb.oci.emich.edu`) when running `npm run sync:classes` (`scripts/fetch-emu-classes.mjs`).
  - Network access to WCC's Ellucian Experience public section catalog (`experience.elluciancloud.com/wcc/...`) and a Chromium browser runtime via Playwright when running `npm run sync:wcc-classes` (`scripts/fetch-wcc-classes.mjs`).
- **Optional Google Maps Services (Class Routes):**
  - Optional Google Maps JavaScript API browser key (`VITE_GOOGLE_MAPS_API_KEY`) for rendering Class Routes building pins; external Google Maps Directions links (`/maps/dir/?api=1`) open separately without consuming the application's key or requiring the Google Routes API.

---

## 3. Conceptual Design

The application follows a **Split-Pane Spatial Workspace** paired with a **Registry-Driven Multi-School Data Layer**:

1. **Always-Visible 50/50 Split-Pane Layout:**
   - The left pane acts as the student's **Task & Discovery Console** (`Events`, `Food`, `Classes`, `Attractions`, `POIs`, `Chats`, `REQUESTS`), while the right pane keeps the **Interactive ArcGIS Campus Map** anchored in view at all times (`md:w-1/2`).
   - Directly eliminates context switching between a schedule/event app and a separate map tab; clicking **Locate** on any item immediately animates the adjacent map without losing the user's current list or scroll position.
2. **Unified Top Navigation & Context Switchers:**
   - A single persistent header holds the **School Selector**, **Campus Selector**, **Module Tabs**, **Auth Status**, and **XP/Level Progress**.
   - Keeps all university resources one click apart and enforces a consistent, predictable mental model across institutions and campuses.
3. **Zero-Friction Guest Entry with Optional Account Sync:**
   - On launch, `App.jsx` automatically establishes an anonymous Firebase Auth session so Firestore security rules permit live browsing of events and chats right away, while clearly separating guest sessions from email/password accounts that persist schedules and XP across devices.
   - Lowers the barrier to entry ("user-friendly") so students can evaluate the map and catalog immediately before committing to account creation.
4. **Static Pre-Compiled Course Catalog + Local Client Filtering:**
   - Rather than scraping Banner or Ellucian Experience live in the browser (which fails due to CORS, session-cookie, or client-rendered virtualized table constraints), offline scripts (`scripts/fetch-emu-classes.mjs` and `scripts/fetch-wcc-classes.mjs`) pre-fetch and normalize sections into static term JSON files (`public/data/classes-202710.json`, `classes-202720.json` for EMU; `public/data/wcc/classes-202701.json` for WCC) indexed by each school's `catalog-index.json`.
   - Delivers instant sub-second search across EMU (`6,280` sections across Fall 2026 + Winter 2027, mapped to coordinates and `BuildingFloorWidget`) and WCC (`1,434` Winter 2027 sections with enrollment status badges and official resource links).
5. **Modular School Data Registry (`src/data/`):**
   - `SCHOOLS` and `SCHOOL_DATA` decouple university-specific assets (ArcGIS layers, coordinates, aliases, dining, POIs, attractions, seed events, and floor parsers) from `App.jsx` presentation logic.
   - Preserves a unified UI while allowing new campuses (such as U-M Ann Arbor, Dearborn, and Flint, and WCC Main Campus) to plug into the same shared map and portal components.
6. **Conditional Class Routes Subview (EMU):**
   - Rather than adding a separate top-level tab or duplicating schedule entry, **Class Routes** mounts conditionally inside **Classes → My EMU Class Schedule** via a header toggle (`showClassRoutes`) while preserving the semester switcher, ArcGIS map, Firestore persistence, and XP state.
   - Directly extends the existing schedule workspace with spatial-temporal transition checks between consecutive classes.

---

## 4. Functional Requirements

- **FR-1 Authentication & Session Modes:**
  - The system shall establish an anonymous Firebase session automatically on load for guest browsing.
  - The system shall allow users to create an email/password student account (capturing Name, Major, Email, Password `>= 6` chars) or sign in to an existing account, syncing `studentProfile` state with Firestore, and sign out back to a guest session.
- **FR-2 Multi-School & Multi-Campus Navigation:**
  - The system shall allow switching between configured schools (`EMU`, `U-M`, `WCC`) and campuses (`Main Campus`, `West Campus`; `Ann Arbor`, `Dearborn`, `Flint`; `Main Campus` for WCC), dynamically updating map extent/zoom, active ArcGIS `FeatureLayer` visibility, scoped Firestore collections, and left-pane lists.
- **FR-3 Interactive ArcGIS Map & Locate Beacon:**
  - The system shall render a shared ArcGIS `MapView` supporting pan, zoom, and feature click popups.
  - Any **Locate** action shall resolve the target against visible ArcGIS `FeatureLayer` attributes (using `locationAliases` and `locationQueryReplacements`), fall back to `verifiedCoordinates` or item `(lng, lat)`, fly to the target (`900ms`), open an info popup, and optionally trigger a 3-second auto-hiding blinking screen-space beacon.
- **FR-4 Class Catalog Search & Manual Schedule Entry:**
  - When a school defines `catalog.indexUrl` (EMU and WCC), the system shall lazy-load its `catalog-index.json` and per-term section JSONs and filter sections by course ID, CRN, title, or building name (minimum 2 characters, up to 20 results), displaying enrollment `status` badges (e.g., `Waitlist`, `Closed`, `Permission`) when non-`Open`.
  - When `catalog.resources` is defined (WCC), the system shall display external official schedule/catalog links above the schedule and pass a context-appropriate `emptyStateMessage` to `ClassScheduleTimeline`.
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
  - The system shall display campus-filtered Dining (`Food`) and Service (`POIs`) cards with hours, payment/contact details, optional official `sourceUrl` links, and **Locate** actions.
  - The **Attractions** tab shall provide regional sub-tabs (`Campus` / `Ypsi` for EMU; `Ann Arbor` for U-M; `Nearby Ann Arbor` for WCC), optional `Official sources` link bar when items define `sourceUrl`, plot interactive `GraphicsLayer` markers, and synchronize card selection with map marker clicks and the 3-second blinking beacon.
- **FR-9 Real-Time Campus Chats:**
  - The system shall stream school-scoped chat messages from Firestore, filter them across `#General`, `#FreeFood`, `#StudyGroup`, and `#GameDay` channels, auto-scroll to newest messages, and award `+5 XP` per sent message.
- **FR-10 Gamification, Swoop Campus Guide & Utility Features:**
  - The system shall track `xp` and `level`, automatically leveling up at every `100 XP` threshold with toast and Swoop announcements.
  - Swoop Campus Guide shall cycle school-specific tips on click and support Web Speech voice synthesis toggled either on the widget or in Portal Settings.
  - The **Destroy** header button shall play a non-destructive 2.8-second meteorite and screen-shake animation.
- **FR-11 Class-to-Class Travel Planning (EMU):**
  - When viewing EMU's class schedule, the system shall allow toggling into **Class Routes**, reusing the active term's saved schedule, displaying timed meetings by selected weekday (`Mon`–`Sun`, Banner codes `M`/`T`/`W`/`R`/`F`/`S`/`U`), and switching between **Walk** and **Drive** modes.
  - The system shall estimate outdoor travel distance and time between consecutive physical meetings, flag negative intervals as overlaps, flag insufficient gaps as potential late arrivals, show unavailable estimates when a location is online or lacks resolved coordinates, and show zero outdoor minutes for same-building transitions.
  - The system shall optionally display known building coordinates on a lazily loaded Google Map (`Show Google Map`) and provide external Google Maps directions links for distinct physical buildings while retaining all schedule analysis if the map key is unconfigured or map loading fails.

---

## 5. Implementation

- **Frontend Stack:** React 19 SPA compiled by Vite (`src/main.jsx` -> `src/App.jsx`), styled with Tailwind CSS utility classes + custom EMU CSS variables/keyframes (`src/App.css`, `src/index.css`).
- **ArcGIS Integration:** Loaded asynchronously from `https://js.arcgis.com/4.30/` via RequireJS AMD (`window.require`). `App.jsx` maintains imperative refs (`mapViewRef`, `webMapRef`, `esriModulesRef`, `attractionsLayerRef`, `schoolLayersBySchoolRef`, `selectedMapConfigRef`) so React re-renders do not tear down the WebGL map instance.
- **Firestore Schema (`/artifacts/emu-campus-portal/...`):**
  - Private profile: `/artifacts/emu-campus-portal/users/{uid}/profile/student_data`
  - Public school collections (EMU / U-M / WCC):
    - `public/data/events`, `events_umich` & `events_wcc`
    - `public/data/event_requests`, `event_requests_umich` & `event_requests_wcc`
    - `public/data/campus_chats`, `campus_chats_umich` & `campus_chats_wcc`
- **Banner SSB Catalog Pipeline (`scripts/fetch-emu-classes.mjs`):** Uses a custom `CookieJar` to persist Banner session cookies between `/term/search` and paginated `/searchResults/searchResults` calls, decodes HTML entities, formats `MTWRFSU` days and 12-hour times, resolves building codes via `scripts/emu-buildings.json`, and emits `catalog-index.json` + `classes-<term>.json`.
- **WCC Ellucian Experience Scraper (`scripts/fetch-wcc-classes.mjs`):** Launches headless Chromium via `playwright`, waits for the unfiltered WCC browse-sections count (`readPageCount`), incrementally scrolls the virtualized section list (`scrollPage`, `captureVisibleSections`), normalizes days/times/locations (`normalizeDays`, `parseTimeRange`, `normalizeLocation`, `mergeConcurrentMeetings`, `normalizeRow`), preserves enrollment `status`, `credits`, and `courseUrl`, and writes `public/data/wcc/catalog-index.json` + `classes-<term>.json` (`570` online, `10` off-campus, `854` unmapped building codes because WCC has no campus ArcGIS building coordinate lookup yet).
- **CI/CD Deployment:** GitHub Actions workflows (`.github/workflows/firebase-hosting-merge.yml` and `firebase-hosting-pull-request.yml`) build `my-react-app/frontend_map` and publish preview/live bundles to Firebase Hosting (`emumap-c36a9`).
- **Class Routes Travel Estimation & External Mapping (`ClassRoutes.jsx`, `ClassLocationMap.jsx`, `googleRouting.mjs`):**
  - `ClassRoutes` reuses `buildTimelineSchedule` and `DAYS` from `ClassScheduleTimeline.jsx` without adding Firestore collections or fields. `estimate(a, b, mode)` computes straight-line Haversine distance (`3958.8` mi Earth radius), applies a detour factor (`1.25` walking, `1.5` driving), divides by assumed speed (`3` mph walking, `15` mph driving), and rounds upward with `Math.ceil(miles / speed * 60)`.
  - `gap = next.startMin - current.endMin`; negative gaps report overlaps, `gap < e.minutes` reports a potential late arrival, same-building transitions return `0 min · 0.00 mi · Same building (outdoor only)`, and external links target `https://www.google.com/maps/dir/?api=1` using coordinates or `${building}, Eastern Michigan University, Ypsilanti, MI`.
  - `ClassLocationMap` lazily loads `maps.googleapis.com/maps/api/js` via `googleRouting.mjs` (shared promise, 20-second timeout, `script.onerror` handling), deduplicates markers by `lat,lng`, and calls `fitBounds` when multiple buildings are present.
  - *Technical Limitations:* Estimates are heuristic outdoor approximations (excluding road/path geometry, live traffic, indoor room-to-room travel, and parking); `point()` reads class-level `lat`/`lng` only when the meeting building matches the class building; only consecutive sorted meetings are paired (online meetings can interrupt physical pairs); Google Maps loading failures are handled at the script level (live key/billing errors require browser testing); and the feature is currently gated to EMU (`selectedSchoolId === "emu"`).

---

## 6. Application Programs (Repo-Internal Modules Only)

> **Scope Note:** This section documents **only modules owned inside this repository**. External third-party libraries (`react`, `react-dom`, `firebase/*`, `lucide-react`, ArcGIS JS SDK AMD modules, Tailwind CDN, and Node built-ins) are omitted.

### 6.1 Repo-Internal Module Calling & Import Matrix

| Caller / Source Module | Calls / Imports / Loads | Purpose |
| :--- | :--- | :--- |
| `my-react-app/frontend_map/index.html` | `src/main.jsx` (via `<script type="module">`) | Bootstraps the client SPA inside `#root`. |
| `my-react-app/frontend_map/src/main.jsx` | `src/index.css`, `src/App.jsx` (`App`) | Applies global CSS reset and mounts `<App />`. |
| `my-react-app/frontend_map/src/App.jsx` | `src/App.css`, `src/components/ClassScheduleTimeline.jsx` (`ClassScheduleTimeline`), `src/components/ClassRoutes.jsx` (`ClassRoutes`), `src/data/index.js` (`SCHOOL_DATA`, `SCHOOLS`), `public/data/catalog-index.json` / `classes-*.json` and `public/data/wcc/catalog-index.json` / `classes-202701.json` (via `fetch`) | Orchestrates header, school/campus state, ArcGIS map helpers (`createSharedSchoolMap`, `setActiveSchoolLayers`, `configureSchoolMap`), schedule normalization (`normalizeSchedulesByTerm`, `normalizeSchedulesBySchool`, `flattenSchedulesByTerm`), catalog resource/status rendering, event/chat/auth handlers, and toggles between `<ClassScheduleTimeline />` and `<ClassRoutes />` (when `selectedSchoolId === "emu"`). Passes `SCHOOL_DATA[id].parseRoomFloor` down to `<ClassScheduleTimeline />`. |
| `my-react-app/frontend_map/src/components/ClassScheduleTimeline.jsx` | `src/components/BuildingFloorWidget.jsx` (`BuildingFloorWidget`), invokes `parseRoomFloor` (from `src/data/emu/buildingFloors.js` via `App.jsx` prop) and callbacks `onLocateClass` / `onRemoveClass` (in `App.jsx`) | Runs `buildTimelineSchedule` -> `computeDayLayout`, `parseTimeToMinutes`, `parseLegacyTimeString`, `formatHourLabel`, `getLocationBadge`, renders `emptyStateMessage` when empty, and renders `<BuildingFloorWidget />` for selected on-campus rooms. Also exports `DAYS` and `buildTimelineSchedule` for `ClassRoutes.jsx`. |
| `my-react-app/frontend_map/src/components/ClassRoutes.jsx` | `src/components/ClassScheduleTimeline.jsx` (`DAYS`, `buildTimelineSchedule`), `src/components/ClassLocationMap.jsx` (`ClassLocationMap`) | Filters timed weekday meetings, computes consecutive Haversine/detour travel estimates (`estimate`, `point`, `campus`, `same`), flags overlaps/late arrivals, renders external Google Maps directions links (`maps`), and passes day building coordinates to `<ClassLocationMap />`. |
| `my-react-app/frontend_map/src/components/ClassLocationMap.jsx` | `src/components/googleRouting.mjs` (`loadMaps`, `googleConfigured`) | Lazily mounts a Google Map when toggled, deduplicates building coordinates, plots markers, fits map bounds, and cleans up markers on update/unmount. |
| `my-react-app/frontend_map/src/components/googleRouting.mjs` | Google Maps JavaScript API (`maps.googleapis.com/maps/api/js`, via `VITE_GOOGLE_MAPS_API_KEY`) | Checks `googleConfigured`, injects the Google Maps script once with callback `__emuClassRoutesReady`, and enforces script error handling plus a 20-second timeout. |
| `my-react-app/frontend_map/src/components/BuildingFloorWidget.jsx` | Invokes `parseRoomFloor` prop (resolved to `src/data/emu/buildingFloors.js:parseRoomFloor`) | Computes active floor and renders vertical floor stack diagram. |
| `my-react-app/frontend_map/src/data/index.js` | `src/data/emu/index.js` (`DATA`), `src/data/umich/index.js` (`DATA`), `src/data/wcc/index.js` (`DATA`), `src/data/schools.js` (`SCHOOLS`) | Aggregates `SCHOOL_DATA` map and re-exports `SCHOOLS`. |
| `my-react-app/frontend_map/src/data/schools.js` | `src/data/emu/school.js` (`EMU_SCHOOL`), `src/data/umich/school.js` (`UMICH_SCHOOL`), `src/data/wcc/school.js` (`WCC_SCHOOL`) | Exports ordered `SCHOOLS` configuration array. |
| `my-react-app/frontend_map/src/data/emu/index.js` | `src/data/emu/attractions.js`, `src/data/emu/buildingFloors.js` (`parseRoomFloor`), `src/data/emu/locations.js`, `src/data/emu/events.js` | Bundles all EMU domain datasets into `DATA`. |
| `my-react-app/frontend_map/src/data/emu/buildingFloors.js` | Internal helpers: `parseRoomFloor` -> `getBuildingFloorConfig`, `formatFloorLabel` | Resolves EMU building names/aliases and room strings to floor stacks. |
| `my-react-app/frontend_map/src/data/umich/index.js` | `src/data/umich/attractions.js`, `src/data/umich/locations.js` | Bundles U-M domain datasets into `DATA`. |
| `my-react-app/frontend_map/src/data/wcc/index.js` | `src/data/wcc/school.js` (`WCC_SCHOOL`) | Exports WCC dining, POIs, `Nearby Ann Arbor` attractions, and Swoop buddy tips (`DATA`). |
| `package.json` (root) & `my-react-app/frontend_map/package.json` | `scripts/fetch-emu-classes.mjs`, `scripts/fetch-wcc-classes.mjs`, `scripts/fetch-wcc-classes.test.mjs` | Runs EMU (`sync:classes`) and WCC (`sync:wcc-classes`, `test:wcc-classes`, `setup:wcc-scraper`) catalog CLI scripts. |
| `scripts/fetch-emu-classes.mjs` | Reads `scripts/emu-buildings.json`; writes `public/data/catalog-index.json`, `public/data/classes-202710.json`, `public/data/classes-202720.json` | Offline ETL pipeline running `main()` -> `parseArgs`, `fetchAvailableTerms`, `fetchTermSections`, `normalizeSection`, `CookieJar`, `fetchWithRetry`, `formatDays`, `format12HourTime`, `decodeHtmlEntities`. |
| `scripts/fetch-wcc-classes.mjs` | Scrapes WCC Ellucian Experience via `playwright`; writes `public/data/wcc/catalog-index.json`, `public/data/wcc/classes-202701.json` | Offline Playwright scraper running `main()` -> `parseArgs`, `readPageCount`, `getCountText`, `getScrollState`, `scrollPage`, `captureVisibleSections`, `normalizeRow`, `normalizeDays`, `parseTimeRange`, `normalizeLocation`, `mergeConcurrentMeetings`, `compareSections`, `getCounts`. |
| `scripts/fetch-wcc-classes.test.mjs` | `scripts/fetch-wcc-classes.mjs` (`normalizeDays`, `normalizeRow`, `readPageCount`, `parseTimeRange`) | Offline 5-case unit test suite verifying WCC day/time parsing, unfiltered count guard, concurrent room merging, async online detection, and `OFFCMP` classification. |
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
    SCHOOLS --> WCCSCH["src/data/wcc/school.js"]
    DATAIDX --> EMUIDX["src/data/emu/index.js"]
    DATAIDX --> UMIDX["src/data/umich/index.js"]
    DATAIDX --> WCCIDX["src/data/wcc/index.js"]
    WCCIDX --> WCCSCH
    EMUIDX --> EMUATTR["src/data/emu/attractions.js"]
    EMUIDX --> EMULOC["src/data/emu/locations.js"]
    EMUIDX --> EMUEV["src/data/emu/events.js"]
    EMUIDX --> FLOORS["src/data/emu/buildingFloors.js"]
    UMIDX --> UMATTR["src/data/umich/attractions.js"]
    UMIDX --> UMLOC["src/data/umich/locations.js"]

    %% Internal App.jsx Procedures -> UI Components & Static Data
    APP -->|"createSharedSchoolMap / configureSchoolMap / setActiveSchoolLayers"| DATAIDX
    APP -->|"fetch(catalog.indexUrl)"| CATIDX["public/data/catalog-index.json + wcc/catalog-index.json"]
    APP -->|"fetch(term.file)"| CATDATA["public/data/classes-*.json + wcc/classes-202701.json"]
    APP -->|"renders + passes parseRoomFloor, onLocateClass, onRemoveClass"| TIMELINE["src/components/ClassScheduleTimeline.jsx"]
    TIMELINE -->|"buildTimelineSchedule -> computeDayLayout, parseTimeToMinutes, parseLegacyTimeString"| TIMELINE
    TIMELINE -->|"renders + passes parseRoomFloor"| FLOORWID["src/components/BuildingFloorWidget.jsx"]
    FLOORWID -->|"calls parseRoomFloor -> getBuildingFloorConfig, formatFloorLabel"| FLOORS
    TIMELINE -->|"onLocateClass -> handleLocateItem"| APP
    TIMELINE -->|"onRemoveClass -> handleRemoveClass -> persistTermSchedules"| APP
    APP -->|"showClassRoutes (EMU) + activeTermClasses"| ROUTES["src/components/ClassRoutes.jsx"]
    ROUTES -->|"imports DAYS / buildTimelineSchedule"| TIMELINE
    ROUTES -->|"passes resolved coordinates"| CLMAP["src/components/ClassLocationMap.jsx"]
    CLMAP -->|"loadMaps / googleConfigured"| GROUTE["src/components/googleRouting.mjs"]
    GROUTE -->|"loads script with VITE_GOOGLE_MAPS_API_KEY"| GMAPS["Google Maps JS API"]

    %% Offline Data Pipeline & Test Regimen
    PKG["package.json (sync:classes / sync:wcc-classes)"] --> FETCH["scripts/fetch-emu-classes.mjs (main)"]
    PKG --> WCCFETCH["scripts/fetch-wcc-classes.mjs (main)"]
    FETCH -->|"reads building map"| BLDGS["scripts/emu-buildings.json"]
    FETCH -->|"writes EMU catalog"| CATIDX
    FETCH -->|"writes EMU sections"| CATDATA
    WCCFETCH -->|"writes WCC catalog & sections"| CATIDX
    WCCFETCH -->|"writes WCC sections"| CATDATA
    TEST["src/data/emu/buildingFloors.test.js"] -->|"tests"| FLOORS
    TEST -->|"cross-checks campus buildings"| BLDGS
    WCCTEST["scripts/fetch-wcc-classes.test.mjs"] -->|"tests"| WCCFETCH
```

#### Procedure Calling Regimen Summary

1. **Startup Regimen:** `index.html` loads `src/main.jsx`, which mounts `App` (`src/App.jsx`). `App` reads `SCHOOLS` and `SCHOOL_DATA` from `src/data/index.js`, initializes map layers via `createSharedSchoolMap` -> `configureSchoolMap` -> `setActiveSchoolLayers`, and runs guest/profile/public Firestore listeners.
2. **Navigation & Locate Regimen:** Header events invoke `handleSchoolChange` (calling `getDefaultEventLocation`, `setActiveSchoolLayers`, `clearBlinkMarker`) or `handleCampusChange`; tab **Locate** buttons invoke `handleLocateItem` or `handleLocateAttraction` -> `handleLocateItem` -> `triggerBlinkAtPoint`.
3. **Class Schedule & Class Routes Regimen:** Opening `Classes` triggers `fetch` against the active school's `catalog-index.json` (`public/data/catalog-index.json` for EMU; `public/data/wcc/catalog-index.json` for WCC) and `classes-*.json`. Adding or removing a class calls `handleAddCatalogSection` / `handleAddClass` / `handleRemoveClass` -> `persistTermSchedules` (calling `flattenSchedulesByTerm`) and `awardXP`. `App` renders `ClassScheduleTimeline`, which runs `buildTimelineSchedule` (`parseTimeToMinutes`, `parseLegacyTimeString`, `computeDayLayout`) and delegates room visualization to `BuildingFloorWidget` -> `parseRoomFloor` (`getBuildingFloorConfig`, `formatFloorLabel`). For EMU, toggling **Class Routes** mounts `ClassRoutes`, which reuses `buildTimelineSchedule` and `DAYS` to compute consecutive `Walk`/`Drive` estimates, external directions links, and optional building markers via `ClassLocationMap` -> `googleRouting.mjs` (`loadMaps`).
4. **Events & Chat Regimen:** Event cards dispatch `handleToggleAttending` (`getEventProfileKey`, `awardXP`), `addToGoogleCalendar`, and `handleCreateEventSubmit`; the moderation queue dispatches `handleApproveRequest` (`awardXP`) and `handleDeclineRequest`; the chat bar dispatches `handleSendChat` (`awardXP`).
5. **Offline Build & Verification Regimen:** `scripts/fetch-emu-classes.mjs` (`main`) reads `scripts/emu-buildings.json`, invokes `fetchAvailableTerms` -> `fetchTermSections` -> `normalizeSection`, and emits `public/data/catalog-index.json` and `public/data/classes-*.json`. Separately, `scripts/fetch-wcc-classes.mjs` scrapes WCC's Ellucian Experience catalog into `public/data/wcc/catalog-index.json` and `classes-202701.json`, verified by `scripts/fetch-wcc-classes.test.mjs`, while `buildingFloors.test.js` cross-validates `buildingFloors.js` against `scripts/emu-buildings.json`.
