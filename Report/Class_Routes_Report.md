# Interactive Campus Map — Class Routes Implementation Report
 
**Status:** Local integration package prepared; commit, full application build and live map verification pending.

---

## 1. Problem Statement

The existing EMU class catalog and seven-day schedule timeline show when and where classes meet. Students must still determine whether the time between consecutive classes is sufficient to travel between buildings. Class Routes extends the existing Classes module to provide spatial-temporal planning without requiring duplicate schedule entry.

### Core Motivations
1. **Centralization:** Reuse the selected semester's saved classes within the existing portal.
2. **Spatial-Temporal Awareness:** Compare estimated outdoor travel time with the available interval between meetings.
3. **Low Friction:** Offer building markers and external navigation links without requiring a separate Google Routes API subscription.

---

## 2. System Requirements

- Existing React/Vite frontend, Tailwind utility styling and `lucide-react` icons.
- Existing `ClassScheduleTimeline.jsx` exports `DAYS` and `buildTimelineSchedule`.
- Optional Google Maps JavaScript API access, billing and a website/API-restricted browser key in `my-react-app/frontend_map/.env.local` (`VITE_GOOGLE_MAPS_API_KEY`). Do not commit the key. Vite embeds it in the browser bundle; it is not a server-side secret.
- Network access to Google Maps for optional map rendering and external directions. No Google Routes API or new npm dependency is required.

---

## 3. Conceptual Design

The Class Routes view is a conditional subview of **Classes → My EMU Class Schedule**, not a standalone application or new top-level portal. A green navigation button in the schedule header toggles between the existing schedule and routing view. The semester switcher remains available; the selected term is passed to the component and changing terms remounts it. The existing ArcGIS map, Firebase persistence, XP and class management logic are not replaced.

## 4. Functional Requirements

- **FR-11 Class-to-Class Travel Planning (proposed extension):** The system shall reuse saved classes, display timed meetings by selected weekday, allow walking/driving selection, estimate outdoor travel between consecutive meetings, and compare the estimate against the available interval.
- The system shall flag negative intervals as overlaps, flag insufficient estimated travel time as potential late arrival, and show unavailable estimates when a location cannot be resolved.
- The system shall optionally display known building coordinates on a Google Map and offer external Google Maps directions for distinct physical buildings. It shall retain schedule analysis when the map is unavailable.

---

## 5. Implementation

### 5.1 Repo-Internal Module Calling & Import Matrix

| Caller / Source Module | Calls / Imports / Loads | Purpose |
| :--- | :--- | :--- |
| `src/App.jsx` | `ClassRoutes.jsx` | Maintains `showClassRoutes`, passes `activeTermClasses`, `termLabel`, and `onBack`; preserves existing schedule UI in the alternate branch. |
| `src/components/ClassRoutes.jsx` | `ClassScheduleTimeline.jsx`, `ClassLocationMap.jsx` | Reuses `buildTimelineSchedule` and `DAYS`, sorts meetings, estimates travel, displays warnings and directions links. |
| `src/components/ClassLocationMap.jsx` | `googleRouting.mjs` | Lazily initializes Google Map, deduplicates markers by coordinates, fits bounds and cleans up markers. |
| `src/components/googleRouting.mjs` | Google Maps JavaScript API script | Reads the Vite key, shares a loading promise, handles script errors and a 20-second timeout. Despite its filename, it does not call the Routes API. |

### 5.2 Travel Estimation

`estimate(a,b,mode)` uses the Haversine formula with Earth radius 3,958.8 miles. Walking distance is multiplied by 1.25 and driving distance by 1.5 to approximate detours. Assumed speeds are 3 mph and 15 mph respectively. Minutes are rounded upward using `Math.ceil(distance / speed * 60)`.

`gap = next.startMin - current.endMin`. Negative gaps are overlaps; otherwise a gap smaller than estimated minutes triggers a potential late arrival warning. Same-building transitions return zero outdoor minutes, not zero room-to-room travel time. Online and unresolved locations do not receive travel estimates. Directions links use coordinates when available and building names otherwise.

### 5.3 Data & External Services

The feature consumes existing schedule state without adding Firestore fields or writes. The optional Google map displays building pins only; no route geometry is drawn on either map. External Google Maps URLs (`/maps/dir/?api=1`) open navigation separately and do not require the application's key.

---

## 6. Intended Use Case

**Actor:** EMU student with a saved semester schedule.  
**Precondition:** At least two timed meetings are present for a selected weekday to compare a transition.

1. Open Classes and select the academic term.
2. Select Class Routes in the schedule header.
3. Select the weekday and Walk or Drive.
4. Review consecutive meetings, estimated travel and available time.
5. Optionally select Show Google Map or open directions in Google Maps.
6. Select Back to schedule to return to normal class management.

---

## 7. Sample Output & Acceptance Tests

The following are illustrative expected outputs, not observed browser or live API results.

| Scenario | Expected Output |
| :--- | :--- |
| 10:00–11:50 and 11:00–12:50 meetings | Classes overlap by 50 minutes |
| 10-minute gap, estimated 6-minute travel | 4 min to spare (outdoor estimate) |
| 5-minute gap, estimated 8-minute travel | Potential late arrival: 3 min |
| Same building | 0 min · 0.00 mi · Same building (outdoor only) |
| Missing coordinates or online meeting | Travel estimate unavailable |
| No timed meetings | No timed classes on this day. |
| Missing API key | Map key not configured; estimates and directions remain available |

Acceptance checks pending: full Vite build, schedule/semester switching, map authentication and rendering with a restricted key, external links, mobile layout, and regression testing of existing ArcGIS, schedule persistence and XP behavior.

---

## 8. Limitations & Future Work

- Estimates are heuristic, not measured road/path distances, traffic-aware ETAs or turn-by-turn directions.
- Indoor travel, parking, accessibility and actual entrances are not modeled.
- The current `point` helper uses class-level coordinates only when the meeting building matches the class building; alternate meeting locations may lack estimates even when meeting-level coordinates exist.
- Consecutive sorted meetings are compared; this is not an exhaustive pairwise conflict detector. Online meetings can interrupt physical transitions.
- Google map loading failures are handled at script level; live authentication and billing error behavior still needs browser verification.
- The installer targets the inspected EMU `mark_branch` layout. Integration with the multi-school refactor in `colin_branch`/`main` must be reviewed during merge; U-M support is not claimed.
- Future work may add a path-based routing provider, meeting-level coordinates, indoor/parking allowances and automated regression tests.

---

## 9. Implementation Blame & References

Proposed contributor attribution: Mark Word — Class Routes schedule integration, heuristic travel estimates, optional Google Maps visualization and directions links. Git commit and blame evidence are pending; no historical commit attribution is changed.

- [Implementation Plan](Implementation_Plan.md)
- [Implementation Manual](Implementation_Manual.md)
- [Sample Output](Sample_Output.md)
- [Google Maps JavaScript API](https://developers.google.com/maps/documentation/javascript/overview)
- [Google Maps URLs](https://developers.google.com/maps/documentation/urls/get-started)
