# Interactive Campus Map — Sample Output

This document presents verified outputs observed from the repository's unit tests, JavaScript syntax checks, `oxlint` linter, Vite production build, building floor parser, and EMU course catalog dataset, alongside representative Firestore document structures, UI workflow states, and illustrative Class Routes scenarios derived from the application source.

---

## 1. Unit Test Suite Output (`buildingFloors.test.js`)

Command executed:
```bash
node --test my-react-app/frontend_map/src/data/emu/buildingFloors.test.js
```

Observed output:
```text
✔ all campus buildings in emu-buildings.json have floor configs (0.93675ms)
✔ parses standard 3-digit room numbers (0.756417ms)
✔ parses lower-level L0xx rooms (0.086459ms)
✔ parses wing-prefixed rooms like N110 (0.077667ms)
✔ parses combined and suffixed rooms (0.080292ms)
✔ parses sub-100 rooms as lower level when building has LL/G (0.058833ms)
✔ parses special named rooms and unparsed placeholders (0.105958ms)
✔ handles null, empty, and whitespace-only rooms as no-room (0.147209ms)
✔ dynamically expands floor stack above configured top floor for any building (0.166916ms)
✔ handles unknown buildings cleanly (0.1705ms)
ℹ tests 10
ℹ suites 0
ℹ pass 10
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 56.590667
```

---

## 2. JavaScript Syntax Check, Linter & Vite Build Output

Command executed across `src/data/*.js`, `src/data/emu/*.js`, `src/data/umich/*.js`, `vite.config.js`, and `scripts/fetch-emu-classes.mjs`:
```text
All JS syntax checks passed
```

Observed `node --check` verification on `googleRouting.mjs`:
```bash
node --check my-react-app/frontend_map/src/components/googleRouting.mjs
```
Exited with code `0`.

Observed `oxlint` and `vite build` output on `mark_branch` (`npm --prefix my-react-app/frontend_map run lint` and `build`):
```text
Found 14 warnings and 0 errors.
Finished in 271ms on 23 files with 104 rules using 16 threads.

vite v8.3.4 building client environment for production...
✓ 2120 modules transformed.
dist/index.html                   1.15 kB │ gzip:   0.62 kB
dist/assets/index-B0YbzpUx.css    3.21 kB │ gzip:   1.12 kB
dist/assets/index-B98YoqvK.js   920.95 kB │ gzip: 276.18 kB
✓ built in 1.69s
```

---

## 3. Room-to-Floor Parser Output (`parseRoomFloor`)

Observed output when invoking `parseRoomFloor(buildingName, room)` from [buildingFloors.js](file:///Users/colinhart/COSC482W/Interactive_Campus_Map/my-react-app/frontend_map/src/data/emu/buildingFloors.js):

```text
=== parseRoomFloor samples ===
Pray-Harrold 503: {
  floors: [
    '1', '2', '3',
    '4', '5', '6',
    '7'
  ],
  activeFloor: '5',
  floorLabel: 'Floor 5',
  status: 'matched'
}
Mark Jefferson L012: {
  floors: [ 'LL', '1', '2', '3', '4', '5' ],
  activeFloor: 'LL',
  floorLabel: 'Lower Level',
  status: 'matched'
}
Honors College AUD: {
  floors: [ '1', '2' ],
  activeFloor: '1',
  floorLabel: 'Floor 1',
  status: 'matched'
}
```

In `BuildingFloorWidget.jsx`, `Pray-Harrold 503` renders a 7-floor vertical stack (`7` down to `1`) with floor `5` highlighted in `#4ade80` and accessibility label `"Pray-Harrold floor diagram: Floor 5 of 7 highlighted for room 503"`.

---

## 4. EMU Course Catalog Pipeline Output (`public/data/`)

### `catalog-index.json` Summary
- **Academic Year:** `2026-2027`
- **Generated At:** `2026-11-27T05:53:07.221Z`
- **Fall 2026 (`202710`):** `3,174` total sections (`1,664` campus, `671` online, `811` tba, `28` off-campus, `0` unmapped)
- **Winter 2027 (`202720`):** `3,106` total sections (`1,275` campus, `689` online, `1,111` tba, `31` off-campus, `0` unmapped)

### Sample Normalized Sections (`classes-202710.json`)
```json
[
  {
    "crn": "11175",
    "classId": "COSC 311",
    "subject": "COSC",
    "courseNumber": "311",
    "section": "0",
    "title": "Algorithms & Data Structures",
    "campus": "Main Campus Crse#000-499",
    "scheduleType": "Comb - Lecture, Laboratory",
    "instructor": "Storks, Shane",
    "locationType": "campus",
    "isOnline": false,
    "isTba": false,
    "meetings": [
      {
        "days": "MW",
        "startTime": "1:00 PM",
        "endTime": "2:50 PM",
        "timeDisplay": "MW 1:00 PM - 2:50 PM",
        "buildingCode": "PRAY-H",
        "buildingName": "Pray-Harrold Hall",
        "canonicalBuilding": "Pray-Harrold",
        "room": "520",
        "locationType": "campus",
        "isOnline": false,
        "isTba": false,
        "lng": -83.6223,
        "lat": 42.2494
      }
    ]
  },
  {
    "crn": "12592",
    "classId": "COSC 311",
    "subject": "COSC",
    "courseNumber": "311",
    "section": "0",
    "title": "Algorithms & Data Structures",
    "campus": "Main Campus Crse#000-499",
    "scheduleType": "Comb - Lecture, Laboratory",
    "instructor": "Tehranipour, Aby",
    "locationType": "campus",
    "isOnline": false,
    "isTba": false,
    "meetings": [
      {
        "days": "TR",
        "startTime": "5:30 PM",
        "endTime": "7:10 PM",
        "timeDisplay": "TR 5:30 PM - 7:10 PM",
        "buildingCode": "PRAY-H",
        "buildingName": "Pray-Harrold Hall",
        "canonicalBuilding": "Pray-Harrold",
        "room": "503",
        "locationType": "campus",
        "isOnline": false,
        "isTba": false,
        "lng": -83.6223,
        "lat": 42.2494
      }
    ]
  }
]
```

---

## 5. Representative Firestore & UI State Outputs

### A. Student Profile Document (`/artifacts/emu-campus-portal/users/{uid}/profile/student_data`)
```json
{
  "displayName": "Eagle Student",
  "email": "student@emich.edu",
  "major": "Computer Science",
  "level": 5,
  "xp": 80,
  "attendingEventIds": ["seed_event_1"],
  "claimedXpEventIds": ["seed_event_1"],
  "savedSchedulesBySchool": {
    "emu": {
      "202710": [
        {
          "id": "cls-11175-1",
          "schoolId": "emu",
          "crn": "11175",
          "term": "202710",
          "course": "COSC 311",
          "title": "Algorithms & Data Structures",
          "building": "Pray-Harrold",
          "room": "520",
          "time": "MW 1:00 PM - 2:50 PM",
          "locationType": "campus",
          "isOnline": false,
          "isTba": false,
          "lng": -83.6223,
          "lat": 42.2494
        }
      ],
      "202720": []
    }
  }
}
```

### B. Representative Workflow Interaction Sequence
1. **App Launch (Guest Mode):** Firebase runs `signInAnonymously(auth)`; header shows `Sign In / Sign Up`, `LVL 5` (`65/100 XP`), `Eastern Michigan University` / `Main Campus`, and Swoop Buddy displays `"Swoop here! Click an event, explore campus tabs, or hit \"ATTENDING!!!\" to gain XP!"`.
2. **Adding `COSC 311` (CRN `11175`):** Schedule timeline places two blocks (`Mon` and `Wed`, `1:00 PM – 2:50 PM`), XP rises from `65` to `80` (`+15 XP`), and Swoop says `"Added COSC 311 (Pray-Harrold 520)! +15 XP!"`.
3. **Selecting the `COSC 311` Block & Clicking `Locate on Map`:** Detail drawer displays `Pray-Harrold 520 • MW 1:00 PM - 2:50 PM`, `BuildingFloorWidget` highlights Floor `5` of `7`, and ArcGIS `MapView` flies to `Pray-Harrold` (`[-83.6223, 42.2494]`, zoom `18`) and opens its popup.
4. **RSVPing to an Event & Approving a Request:** Clicking **Attend?** on `EMU Game Day Tailgate` awards `+25 XP` (pushing `80 + 25 = 105` -> rolls over to `LVL 6` with `5 XP`, triggering toast `"🎉 Level Up! You are now Level 6!"`), and approving a request in `REQUESTS` awards `+30 XP` and moves the event into `Events`.

---

## 6. Class Routes Travel Estimation Outputs (Illustrative / Pending Live Browser Verification)

The scenarios below are **code-derived expected outputs** from [ClassRoutes.jsx](file:///Users/colinhart/COSC482W/Interactive_Campus_Map/my-react-app/frontend_map/src/components/ClassRoutes.jsx) and [ClassLocationMap.jsx](file:///Users/colinhart/COSC482W/Interactive_Campus_Map/my-react-app/frontend_map/src/components/ClassLocationMap.jsx), not live browser or Google Maps API observations.

| Scenario | Expected Output |
| :--- | :--- |
| `10:00–11:50` and `11:00–12:50` meetings | `Classes overlap by 50 minutes` |
| `10`-minute gap, estimated `6`-minute travel | `4 min to spare (outdoor estimate)` |
| `5`-minute gap, estimated `8`-minute travel | `Potential late arrival: 3 min` |
| Same physical building transition | `0 min · 0.00 mi · Same building (outdoor only)` |
| Missing coordinates or online meeting | `Travel estimate unavailable` |
| Weekday with no timed meetings | `No timed classes on this day.` |
| `VITE_GOOGLE_MAPS_API_KEY` not configured | `Map key not configured. Estimates and directions links remain available.` |

**Pending Live Browser & Integration Checks:**
- Interactive verification of semester/school switching while Class Routes is toggled open.
- Live Google Maps JavaScript API rendering, marker deduplication, and restricted-key/billing error states in a browser with `VITE_GOOGLE_MAPS_API_KEY` configured.
- External `/maps/dir/?api=1` directions links, mobile split-pane layout, and regression verification alongside ArcGIS, Firestore persistence, and XP behavior.
