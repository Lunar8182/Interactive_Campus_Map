# Interactive Campus Map — User Interface Design

This document specifies the visual design system, spatial layout, interactive components, modals, and motion behaviors implemented across [index.html](file:///Users/colinhart/COSC482W/Interactive_Campus_Map/my-react-app/frontend_map/index.html), [App.css](file:///Users/colinhart/COSC482W/Interactive_Campus_Map/my-react-app/frontend_map/src/App.css), [index.css](file:///Users/colinhart/COSC482W/Interactive_Campus_Map/my-react-app/frontend_map/src/index.css), [App.jsx](file:///Users/colinhart/COSC482W/Interactive_Campus_Map/my-react-app/frontend_map/src/App.jsx), [ClassScheduleTimeline.jsx](file:///Users/colinhart/COSC482W/Interactive_Campus_Map/my-react-app/frontend_map/src/components/ClassScheduleTimeline.jsx), [BuildingFloorWidget.jsx](file:///Users/colinhart/COSC482W/Interactive_Campus_Map/my-react-app/frontend_map/src/components/BuildingFloorWidget.jsx), [ClassRoutes.jsx](file:///Users/colinhart/COSC482W/Interactive_Campus_Map/my-react-app/frontend_map/src/components/ClassRoutes.jsx), and [ClassLocationMap.jsx](file:///Users/colinhart/COSC482W/Interactive_Campus_Map/my-react-app/frontend_map/src/components/ClassLocationMap.jsx).

---

## 1. Visual Identity & Color System

The interface is styled using Tailwind CSS utility classes (loaded via CDN in `index.html`) paired with custom EMU brand tokens defined both in `tailwind.config` and `:root` CSS variables in `App.css`:

| Token / Role | Hex Value | Usage |
| :--- | :--- | :--- |
| **EMU Green (`emu-green`)** | `#006633` | Top navigation header, primary action buttons, active tab/semester pills, map pins, default building floor chips |
| **EMU Dark (`emu-dark`)** | `#004d26` | Dropdown inputs, active navigation tab background, headings, hover states, toast/modal accents |
| **EMU Light (`emu-light`)** | `#e6f2ec` | Subtle highlighted rows, today's timeline column tint, XP-claimed pills, selected class detail banner |
| **Gold Accent (`emu-yellow`)** | `#facc15` (`yellow-400`/`500`) | Active tab bottom border, `REQUESTS` CTA pill, XP progress bar, active map marker highlight, Swoop Buddy border |
| **Floor Highlight** | `#4ade80` | Active room floor chip inside `BuildingFloorWidget` |
| **Online Class Sky** | `#f0f9ff` / `#0ea5e9` | Sky-blue (`bg-sky-50`, `border-sky-500`) timeline blocks and `Online` badges |
| **Surface & Canvas** | `#f9fafb` (`gray-50`) / `#ffffff` | Left-pane scrollable background (`gray-50`) and elevated content cards (`white` with `border-gray-200`) |

### Campus Block Palette (`CAMPUS_THEMES`)
To visually distinguish concurrent or adjacent courses on the weekly schedule without manual color picking, `ClassScheduleTimeline.jsx` cycles through six high-contrast Tailwind theme pairs (`emerald`, `teal`, `indigo`, `violet`, `amber`, `rose`) for physical/off-campus classes, while reserving `sky` strictly for online courses.

---

## 2. Responsive Shell & Split-Pane Architecture

The application occupies a locked full-viewport shell (`h-screen flex flex-col overflow-hidden`) to behave like a desktop GIS/dashboard workspace:

```text
+-----------------------------------------------------------------------------------+
| HEADER (bg-emu-green): Brand | School v | Campus v | Nav Tabs + REQUESTS | Status |
+-----------------------------------------+-----------------------------------------+
| LEFT PANE (w-full md:w-1/2)             | RIGHT PANE (w-full md:w-1/2)            |
| Scrollable workspace (emu-scrollbar)    | ArcGIS MapView (#emuMapView)            |
|                                         |   + Top-Right Region/Campus Pill        |
| - Events / Food / Classes / Attractions |   + Screen-Space Blinking Beacon        |
|   / POIs / Chats / REQUESTS             |   + ArcGIS Building / Attraction Popups |
+-----------------------------------------+-----------------------------------------+
  [Floating Bottom-Left: Swoop Campus Guide Avatar + Speech Bubble + Voice Toggle]
```

- **Desktop (`md` breakpoint and wider):** Side-by-side 50% / 50% split (`md:flex-row`). The left pane scrolls independently (`overflow-y-auto emu-scrollbar` with `pb-20` bottom clearance for the floating Swoop Buddy widget), while the ArcGIS map remains pinned at full height on the right.
- **Mobile / Narrow Viewports (`< md`):** Stacks vertically (`flex-col`), giving the map a guaranteed `min-height: 360px` (`h-80`) below the active panel.

---

## 3. Top Header Navigation Bar

The `<header>` is grouped into three flex clusters (`flex-wrap justify-between items-center gap-3`):
1. **Identity & Context Cluster (Left):**
   - `GraduationCap` icon + dynamic portal title (`{selectedSchool.shortName} Info Map`).
   - Accessible `<select>` dropdowns for **School** (`EMU` / `U-M`) and **Campus** (`Main` / `West`, or `Ann Arbor` / `Dearborn` / `Flint`).
2. **Primary Tab Bar (Center):**
   - `NAV_TABS`: `Events`, `Food`, `Classes`, `Attractions`, `POIs`, `Chats`. Active tabs display `bg-emu-dark text-white font-semibold border-b-2 border-yellow-400`.
   - **`REQUESTS ({count})` Button:** High-visibility amber/gold button with a `Bell` icon so pending community event submissions are always discoverable.
3. **Account, Gamification & Utility Cluster (Right):**
   - **Auth Pill:** Displays `Connecting...` while Firebase initializes, `Sign In / Sign Up` when browsing as a guest, or the student's truncated `displayName` + `LogOut` icon button when signed in.
   - **XP / Level Pill:** Trophy icon, `LVL {n}`, and animated yellow progress bar (`0–100%`).
   - **Destroy Button:** Red `Flame` CTA triggering the meteorite Easter egg.
   - **Settings Gear:** Opens the Portal Settings modal.

---

## 4. Left-Pane Module Interfaces

### A. `Events` & `REQUESTS` Cards
- **Events:** Horizontal split cards (`lg:flex-row`) on desktop with a 40% cover photo, top-right floating category pill (`.badge-pop`), bottom-left translucent overlay buttons (Google Calendar quick-add + attendee counter), event metadata (`Clock`, `MapPin`), and a 3-button footer (`Details`, `Locate`, and full-width `Attend?` / `You're attending!`).
- **REQUESTS:** Yellow-bordered queue cards displaying the submitter's name/major and three moderation actions (`Locate`, `Decline`, `Approve (+30 XP)`).

### B. `Food` & `POIs` Cards
- Clean single-column information cards pairing header title/address (or hours/contact), a category/type pill (orange for dining, red for POIs/services), descriptive body text, and a bottom action bar with `Locate`.

### C. `Classes` Panel, `ClassScheduleTimeline`, `ClassRoutes` & `BuildingFloorWidget`
1. **Semester Switcher, Class Routes Toggle & Catalog Search Card:**
   - Tabbed term selector (`Fall 2026 (n)`, `Winter 2027 (n)`), optional `Or add manually` toggle (hidden while Class Routes is active), live search input filtering up to 20 sections, and a 5-column responsive manual entry grid (`sm:grid-cols-5`).
   - When `selectedSchoolId === "emu"`, a green **Class Routes** / **Class Schedule** toggle button (`bg-emu-green hover:bg-emu-dark text-white`, `Navigation` icon, `aria-pressed`) sits in the schedule header to swap the timeline/search area for `<ClassRoutes />`.
2. **Weekly Timeline (`ClassScheduleTimeline.jsx`):**
   - **Header Row:** Term summary + color legend (`Campus`, `Online`, `TBA`) + `Timeline | List` segmented toggle.
   - **7-Day CSS Grid (`44px repeat(7, minmax(0, 1fr))`):**
     - Uses `isolate` on the outer container with a sticky day header (`z-20`) so scrolling class blocks (`z-10` / `z-30` selected) and the red current-time line (`z-20` inside the `z-0` grid body) glide cleanly *behind* the sticky day headers.
     - Hour rows (`HOUR_HEIGHT = 44px`) include full-hour solid rules and half-hour dashed rules.
     - Concurrent blocks share horizontal column space via `calc(${leftPct}% + 2px)` and `calc(${widthPct}% - 4px)`.
   - **Selected Class Detail Drawer + `BuildingFloorWidget`:**
     - Appears below the grid when a block is clicked.
     - On the right side of the info block, `BuildingFloorWidget` renders a compact vertical stack of 48px × 14px (`w-12 h-3.5`) floor rectangles ordered top-to-bottom (highest floor at top, `LL`/`G` at bottom), highlighting the matched floor in `#4ade80` with `aria-label` accessibility text.
   - **Unscheduled Section:** Lists asynchronous online and `TBA` courses in compact horizontal rows underneath the grid.
3. **Class Routes Subview (`ClassRoutes.jsx` & `ClassLocationMap.jsx`, EMU):**
   - **Header & Controls:** Term subtitle, `Back to schedule` action (`ArrowLeft`), weekday selector pill strip (`Mon`–`Sun` with `bg-emu-green text-white` active vs. `bg-gray-100 text-gray-700` inactive), and `Walk` / `Drive` mode toggles (`Footprints`, `Car`).
   - **Collapsible `Class locations` Map Card (`ClassLocationMap.jsx`):** Bordered container (`border-green-200`) with a `Show Google Map` / `Hide map` button, lazy `260px`-tall Google Map canvas when expanded, and status fallback notices (`Map key not configured...`, `Google Map unavailable...`) so schedule estimates remain accessible without a map key.
   - **Chronological Meeting & Transition Cards:** Class cards (`bg-emu-light`) alternate with transition cards (`border-green-200`) showing estimated travel time/miles, feasibility status (`text-red-700` for overlaps or potential late arrivals, `text-gray-700` for spare time), and `View directions in Google Maps` external links (`Navigation` icon) for distinct physical buildings.
4. **Academic Building Directory:** Scrollable building reference cards (for EMU) showing building code badges (`PH`, `SILL`, `STRG`, `MJ`, `OWEN`), departments, room ranges, and `Locate` buttons.

### D. `Attractions` View & Region Switcher
- Segmented region pill bar (`Campus (5)`, `Ypsi (9)` for EMU; `Ann Arbor (11)` for U-M) with live counts.
- Keyboard-accessible (`role="button"`, `tabIndex={0}`, Enter/Space) attraction cards that highlight with a green ring (`ring-2 ring-emu-green`) when selected either from the list or by clicking the corresponding map graphic.

### E. `Chats` View
- Full-height flex column (`flex flex-col h-full`) with channel pill selector (`#General`, `#FreeFood`, `#StudyGroup`, `#GameDay`), auto-scrolling message list showing sender name, `LVL` badge, and localized timestamp, and a sticky message input bar.

---

## 5. Right-Pane Map & Floating Overlays

- **ArcGIS MapView (`#emuMapView`):** Renders Josh's handmade EMU campus WebMap (`bf9349e436fd4cdca9f01a2b94390f81`) and dynamically toggles school-specific `FeatureLayer` overlays and the `attractions-layer` `GraphicsLayer`.
- **Screen-Space Blinking Beacon (`.map-beacon-wrapper`):** Positioned dynamically via `MapView.toScreen(point)` and updated on `extent` and `size` watchers. Combines two staggered expanding ripple rings (`.map-beacon-ring`), a blinking center dot (`.map-beacon-dot`), and a high-contrast pill label (`.map-beacon-label`), auto-hiding after 3 seconds.
- **Swoop Campus Guide (Bottom-Left):** Fixed floating circular avatar (`buddy-avatar-float`) paired with a compact white speech bubble (`max-w-xs`) and a mute/unmute Web Speech toggle.
- **Toast Banner (Top-Right):** Dark-green floating pill (`fixed top-16 right-6 z-50`) with a gold border and `Sparkles` icon, auto-dismissing after 3.5 seconds.
- **Modals (`fixed inset-0 bg-black/60 backdrop-blur-sm z-50`):**
  1. **Event Details Modal** (`max-w-lg`, cover photo, XP claimed badge, RSVP toggle)
  2. **Create Event Modal** (`max-w-lg`, scrollable form with coordinates & badge picker)
  3. **Student Sign In / Sign Up Modal** (`max-w-md`, mode toggle, inline error alert)
  4. **Portal Settings Modal** (`max-w-md`, Firebase connection summary & voice synthesis toggle)
