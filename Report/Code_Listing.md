# Interactive Campus Map — Complete Code Listing

## Table of Contents

1. `.firebaserc`
2. `firebase.json`
3. `firestore.rules`
4. `firestore.indexes.json`
5. `package.json`
6. `.github/workflows/firebase-hosting-merge.yml`
7. `.github/workflows/firebase-hosting-pull-request.yml`
8. `my-react-app/frontend_map/package.json`
9. `my-react-app/frontend_map/vite.config.js`
10. `my-react-app/frontend_map/index.html`
11. `my-react-app/frontend_map/src/main.jsx`
12. `my-react-app/frontend_map/src/index.css`
13. `my-react-app/frontend_map/src/App.css`
14. `my-react-app/frontend_map/src/App.jsx`
15. `my-react-app/frontend_map/src/components/ClassScheduleTimeline.jsx`
16. `my-react-app/frontend_map/src/components/BuildingFloorWidget.jsx`
17. `my-react-app/frontend_map/src/components/ClassRoutes.jsx`
18. `my-react-app/frontend_map/src/components/ClassLocationMap.jsx`
19. `my-react-app/frontend_map/src/components/googleRouting.mjs`
20. `my-react-app/frontend_map/src/data/index.js`
21. `my-react-app/frontend_map/src/data/schools.js`
22. `my-react-app/frontend_map/src/data/emu/index.js`
23. `my-react-app/frontend_map/src/data/emu/school.js`
24. `my-react-app/frontend_map/src/data/emu/locations.js`
25. `my-react-app/frontend_map/src/data/emu/attractions.js`
26. `my-react-app/frontend_map/src/data/emu/events.js`
27. `my-react-app/frontend_map/src/data/emu/buildingFloors.js`
28. `my-react-app/frontend_map/src/data/emu/buildingFloors.test.js`
29. `my-react-app/frontend_map/src/data/umich/index.js`
30. `my-react-app/frontend_map/src/data/umich/school.js`
31. `my-react-app/frontend_map/src/data/umich/locations.js`
32. `my-react-app/frontend_map/src/data/umich/attractions.js`
33. `my-react-app/frontend_map/src/data/wcc/index.js`
34. `my-react-app/frontend_map/src/data/wcc/school.js`
35. `scripts/fetch-emu-classes.mjs`
36. `scripts/emu-buildings.json`
37. `scripts/fetch-wcc-classes.mjs`
38. `scripts/fetch-wcc-classes.test.mjs`
39. `my-react-app/frontend_map/public/data/catalog-index.json`
40. `my-react-app/frontend_map/public/data/wcc/catalog-index.json`
41. Generated EMU Course Catalog JSON Datasets (`classes-202710.json`, `classes-202720.json`) — Schema & Sample Entries
42. Generated WCC Course Catalog JSON Dataset (`public/data/wcc/classes-202701.json`) — Schema & Sample Entries

---

## `.firebaserc` (5 lines)

````json
{
  "projects": {
    "default": "emumap-c36a9"
  }
}
````

---

## `firebase.json` (20 lines)

````json
{
  "firestore": {
    "rules": "firestore.rules",
    "indexes": "firestore.indexes.json"
  },
  "hosting": {
    "public": "my-react-app/frontend_map/dist",
    "ignore": [
      "firebase.json",
      "**/.*",
      "**/node_modules/**"
    ],
    "rewrites": [
      {
        "source": "**",
        "destination": "/index.html"
      }
    ]
  }
}
````

---

## `firestore.rules` (11 lines)

````javascript
// Cloud Firestore security rules for the Interactive Campus Map (`emumap-c36a9`).
// Requires an authenticated Firebase session (`signInAnonymously` for guests or
// email/password for signed-in students) before any document read or write.
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if request.auth != null;
    }
  }
}
````

---

## `firestore.indexes.json` (51 lines)

````json
{
  // Example (Standard Edition):
  //
  // "indexes": [
  //   {
  //     "collectionGroup": "widgets",
  //     "queryScope": "COLLECTION",
  //     "fields": [
  //       { "fieldPath": "foo", "arrayConfig": "CONTAINS" },
  //       { "fieldPath": "bar", "mode": "DESCENDING" }
  //     ]
  //   },
  //
  //  "fieldOverrides": [
  //    {
  //      "collectionGroup": "widgets",
  //      "fieldPath": "baz",
  //      "indexes": [
  //        { "order": "ASCENDING", "queryScope": "COLLECTION" }
  //      ]
  //    },
  //   ]
  // ]
  //
  // Example (Enterprise Edition):
  //
  // "indexes": [
  //   {
  //     "collectionGroup": "reviews",
  //     "queryScope": "COLLECTION_GROUP",
  //     "apiScope": "MONGODB_COMPATIBLE_API",
  //     "density": "DENSE",
  //     "multikey": false,
  //     "fields": [
  //       { "fieldPath": "baz", "mode": "ASCENDING" }
  //     ]
  //   },
  //   {
  //     "collectionGroup": "items",
  //     "queryScope": "COLLECTION_GROUP",
  //     "apiScope": "MONGODB_COMPATIBLE_API",
  //     "density": "SPARSE_ANY",
  //     "multikey": true,
  //     "fields": [
  //       { "fieldPath": "baz", "mode": "ASCENDING" }
  //     ]
  //   },
  // ]
  "indexes": [],
  "fieldOverrides": []
}
````

---

## `package.json` (14 lines)

````json
{
  "scripts": {
    "sync:classes": "node scripts/fetch-emu-classes.mjs",
    "setup:wcc-scraper": "playwright install chromium",
    "sync:wcc-classes": "node scripts/fetch-wcc-classes.mjs",
    "test:wcc-classes": "node --test scripts/fetch-wcc-classes.test.mjs"
  },
  "dependencies": {
    "firebase": "^13.3.0"
  },
  "devDependencies": {
    "playwright": "^1.65.2"
  }
}
````
---

## `.github/workflows/firebase-hosting-merge.yml` (19 lines)

````yaml
# GitHub Actions CI/CD workflow configured by Chase Kowalsky.
# Automatically builds the Vite frontend and deploys to Firebase Hosting on pushes to `main`.
name: Deploy to Firebase Hosting on merge
on:
  push:
    branches:
      - main
jobs:
  build_and_deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: cd my-react-app/frontend_map && npm install && npm run build
      - uses: FirebaseExtended/action-hosting-deploy@v0
        with:
          repoToken: ${{ secrets.GITHUB_TOKEN }}
          firebaseServiceAccount: ${{ secrets.FIREBASE_SERVICE_ACCOUNT_EMUMAP_C36A9 }}
          channelId: live
          projectId: emumap-c36a9
````

---

## `.github/workflows/firebase-hosting-pull-request.yml` (21 lines)

````yaml
# This file was auto-generated by the Firebase CLI
# https://github.com/firebase/firebase-tools

name: Deploy to Firebase Hosting on PR
on: pull_request
permissions:
  checks: write
  contents: read
  pull-requests: write
jobs:
  build_and_preview:
    if: ${{ github.event.pull_request.head.repo.full_name == github.repository }}
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: cd my-react-app/frontend_map && npm ci && npm run build
      - uses: FirebaseExtended/action-hosting-deploy@v0
        with:
          repoToken: ${{ secrets.GITHUB_TOKEN }}
          firebaseServiceAccount: ${{ secrets.FIREBASE_SERVICE_ACCOUNT_EMUMAP_C36A9 }}
          projectId: emumap-c36a9
````

---

## `my-react-app/frontend_map/package.json` (26 lines)

````json
{
  "name": "my-react-app",
  "private": true,
  "version": "0.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "lint": "oxlint",
    "preview": "vite preview",
    "sync:classes": "node ../../scripts/fetch-emu-classes.mjs"
  },
  "dependencies": {
    "firebase": "^13.3.0",
    "lucide-react": "^1.72.0",
    "react": "^19.2.8",
    "react-dom": "^19.2.8"
  },
  "devDependencies": {
    "@types/react": "^19.2.18",
    "@types/react-dom": "^19.2.7",
    "@vitejs/plugin-react": "^6.1.1",
    "oxlint": "^1.81.0",
    "vite": "^8.3.0"
  }
}
````

---

## `my-react-app/frontend_map/vite.config.js` (11 lines)

````javascript
/**
 * Vite build and dev-server configuration for the Interactive Campus Map SPA.
 * Enables React Fast Refresh and JSX compilation via `@vitejs/plugin-react`.
 */
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
})
````

---

## `my-react-app/frontend_map/index.html` (39 lines)

````html
<!doctype html>
<!--
  Application HTML Shell (index.html)
  Loads the Tailwind CSS Play CDN with custom EMU brand color tokens
  (`emu-green`, `emu-dark`, `emu-light`) and mounts the React SPA at `#root`.
-->
<html lang="en">

  <head>
    <meta charset="UTF-8" />
    <!-- Campus portal favicon -->
    <link rel="icon" type="image/png" href="/images.png" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Interactive Campus Map</title>

    <!-- Tailwind CDN runtime + custom EMU color palette extension -->
    <script src="https://cdn.tailwindcss.com"></script>
<script>
  tailwind.config = {
    theme: {
      extend: {
        colors: {
          emu: {
            green: '#006633',
            dark: '#004d26',
            light: '#e6f2ec'
          }
        }
      }
    }
  }
</script>
  </head>
  <body>
    <!-- React root container mounted by src/main.jsx -->
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>
````

---

## `my-react-app/frontend_map/src/main.jsx` (15 lines)

````jsx
/**
 * Application entry point.
 * Imports base global styles and mounts the root `<App />` component
 * inside React `StrictMode` on the `#root` DOM element.
 */
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
````

---

## `my-react-app/frontend_map/src/index.css` (17 lines)

````css
/**
 * Global reset and full-viewport sizing rules.
 * Ensures the split-pane flex layout in App.jsx fills 100% of the viewport height.
 */
* {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

html,
body,
#root {
  width: 100%;
  height: 100%;
  min-height: 100vh;
}
````

---

## `my-react-app/frontend_map/src/App.css` (192 lines)

````css
/**
 * Application-level theme tokens, custom scrollbars, ArcGIS map container sizing,
 * and keyframe animations (Swoop Buddy float, Destroy meteorite shower, and map beacon).
 */

/* EMU brand CSS custom properties (mirrored in index.html Tailwind config) */
:root {
  --emu-green: #006633;
  --emu-dark: #004d26;
  --emu-light: #e6f2ec;
  --emu-yellow: #facc15;
}

/* Fallback utility classes for brand colors outside Tailwind CDN purge */
.bg-emu-green { background-color: var(--emu-green); }
.bg-emu-dark { background-color: var(--emu-dark); }
.bg-emu-light { background-color: var(--emu-light); }
.text-emu-green { color: var(--emu-green); }
.text-emu-dark { color: var(--emu-dark); }
.border-emu-green { border-color: var(--emu-green); }
.hover\:bg-emu-dark:hover { background-color: var(--emu-dark); }
.focus\:ring-emu-green:focus { --tw-ring-color: var(--emu-green); }

/* ArcGIS MapView container; min-height ensures visibility on stacked mobile layouts */
#emuMapView {
  height: 100%;
  width: 100%;
  min-height: 360px;
}

/* Event card category badge offset */
.badge-pop {
  top: 10px;
  right: 10px;
}

/* Custom EMU Scrollbar for left-pane lists and weekly timeline */
.emu-scrollbar::-webkit-scrollbar {
  width: 6px;
  height: 6px;
}
.emu-scrollbar::-webkit-scrollbar-track {
  background: #f1f5f9;
}
.emu-scrollbar::-webkit-scrollbar-thumb {
  background: #94a3b8;
  border-radius: 9999px;
}
.emu-scrollbar::-webkit-scrollbar-thumb:hover {
  background: var(--emu-green);
}

/* Meteorite Destruction Feature (header "Destroy" Easter egg) */
@keyframes meteorFall {
  0% {
    transform: translate(0, -40px) rotate(25deg) scale(0.8);
    opacity: 1;
  }
  85% {
    opacity: 1;
  }
  100% {
    transform: translate(-180px, 105vh) rotate(25deg) scale(1.2);
    opacity: 0;
  }
}

.emu-meteorite {
  position: fixed;
  width: 26px;
  height: 26px;
  background: radial-gradient(circle at 30% 30%, #fff3b0 0%, #ff6b6b 35%, #cc0000 80%);
  border-radius: 50%;
  box-shadow: 0 0 18px #ff4500, 0 0 36px #ff8c00;
  pointer-events: none;
  z-index: 9999;
  animation: meteorFall 1.15s linear forwards;
}

/* Glowing meteorite tail */
.emu-meteorite::after {
  content: '';
  position: absolute;
  top: -45px;
  left: 8px;
  width: 10px;
  height: 55px;
  background: linear-gradient(to top, rgba(255, 107, 107, 0.85), transparent);
  border-radius: 9999px;
}

@keyframes portalShake {
  0%, 100% { transform: translate(0, 0) rotate(0deg); }
  15% { transform: translate(-6px, 4px) rotate(-0.5deg); }
  30% { transform: translate(6px, -4px) rotate(0.5deg); }
  45% { transform: translate(-5px, -3px) rotate(-0.4deg); }
  60% { transform: translate(5px, 3px) rotate(0.4deg); }
  75% { transform: translate(-3px, 2px) rotate(-0.2deg); }
}

.portal-destroying {
  animation: portalShake 0.45s infinite;
  filter: contrast(1.1) sepia(0.18);
}

/* Subtle idle hover bob for Swoop Buddy avatar */
@keyframes buddyFloat {
  0%, 100% { transform: translateY(0px); }
  50% { transform: translateY(-4px); }
}

.buddy-avatar-float {
  animation: buddyFloat 3s ease-in-out infinite;
}

/* Blinking Map Beacon for Located Attractions (synced to screen coordinates in App.jsx) */
@keyframes mapBeaconPulse {
  0% {
    transform: translate(-50%, -50%) scale(0.45);
    opacity: 0.9;
  }
  100% {
    transform: translate(-50%, -50%) scale(2.8);
    opacity: 0;
  }
}

@keyframes mapBeaconBlink {
  0%, 100% {
    opacity: 1;
    transform: translate(-50%, -50%) scale(1);
    box-shadow: 0 0 0 3px rgba(255, 255, 255, 0.95), 0 0 18px rgba(250, 204, 21, 0.95);
  }
  50% {
    opacity: 0.35;
    transform: translate(-50%, -50%) scale(1.28);
    box-shadow: 0 0 0 4px rgba(250, 204, 21, 0.95), 0 0 24px rgba(0, 102, 51, 0.95);
  }
}

/* Overlay anchor positioned via inline screen-space (x, y) coordinates from MapView.toScreen */
.map-beacon-wrapper {
  position: absolute;
  pointer-events: none;
  z-index: 25;
  transform: translate(-50%, -50%);
}

.map-beacon-ring {
  position: absolute;
  left: 0;
  top: 0;
  width: 34px;
  height: 34px;
  border-radius: 9999px;
  border: 3px solid #facc15;
  background: rgba(0, 102, 51, 0.22);
  animation: mapBeaconPulse 1.4s ease-out infinite;
}

.map-beacon-ring-delayed {
  animation-delay: 0.7s;
  border-color: #006633;
}

.map-beacon-dot {
  position: absolute;
  left: 0;
  top: 0;
  width: 14px;
  height: 14px;
  border-radius: 9999px;
  background: #006633;
  border: 2.5px solid #ffffff;
  animation: mapBeaconBlink 0.75s ease-in-out infinite;
}

.map-beacon-label {
  position: absolute;
  left: 0;
  top: 18px;
  transform: translateX(-50%);
  background: rgba(0, 77, 38, 0.94);
  color: #ffffff;
  border: 1px solid #facc15;
  border-radius: 9999px;
  padding: 2px 8px;
  font-size: 10px;
  font-weight: 800;
  white-space: nowrap;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.25);
}
````

---

## `my-react-app/frontend_map/src/App.jsx` (3472 lines)

````jsx
/**
 * App.jsx — Root Interactive Campus Map Portal Component
 *
 * Centralizes student campus workflows in a split-pane SPA:
 * - Left pane: Events & approval queue, Dining/Food, Class catalog search & 7-day
 *   schedule timeline, Regional Attractions, Points of Interest (POIs), and Campus Chats.
 * - Right pane: Shared ArcGIS JS SDK 4.30 MapView (featuring Josh's original handmade
 *   EMU campus WebMap overlay and per-school FeatureLayers) with a blinking locate beacon.
 * - Backend: Firebase Authentication (anonymous guest sessions + email/password accounts)
 *   and Cloud Firestore real-time listeners for user profiles, events, requests, and chats.
 */
import React, { useState, useEffect, useRef } from "react";
import { initializeApp } from "firebase/app";
import {
  getAuth,
  signInAnonymously,
  onAuthStateChanged,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from "firebase/auth";
import {
  getFirestore,
  doc,
  setDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  collection,
  addDoc,
  arrayUnion,
  arrayRemove,
} from "firebase/firestore";
import {
  GraduationCap,
  Trophy,
  Flame,
  Settings,
  Plus,
  CalendarPlus,
  Users,
  Clock,
  MapPin,
  Bell,
  Check,
  X,
  Send,
  Utensils,
  BookOpen,
  Landmark,
  Compass,
  MessageSquare,
  UserCircle,
  LogOut,
  Volume2,
  VolumeX,
  Trash2,
  Sparkles,
  ShieldAlert,
  Navigation,
} from "lucide-react";
import ClassScheduleTimeline from "./components/ClassScheduleTimeline";
import ClassRoutes from "./components/ClassRoutes";
import { SCHOOL_DATA, SCHOOLS } from "./data";
import "./App.css";

// ---------------------------------------------------------------------------
// Firebase Configuration & Initialization
// ---------------------------------------------------------------------------

/** Public client configuration for the `emumap-c36a9` Firebase project. */
const firebaseConfig = {
  apiKey: "AIzaSyDifVjQsuO0OLrS-obAlFPIAq1iF5TDFaE",
  authDomain: "emumap-c36a9.firebaseapp.com",
  projectId: "emumap-c36a9",
  storageBucket: "emumap-c36a9.firebasestorage.app",
  messagingSenderId: "716868135148",
  appId: "1:716868135148:web:c007275d6b394e57401dc9",
  measurementId: "G-MZHSKE46XS",
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
/** Root Firestore namespace under `/artifacts/{appId}/...`. */
const appId = "emu-campus-portal";
/** Default EMU dataset used as fallback defaults for initial state. */
const EMU_DATA = SCHOOL_DATA.emu;

// ---------------------------------------------------------------------------
// ArcGIS Shared Multi-School Map Helpers
// ---------------------------------------------------------------------------

/**
 * Instantiates the shared ArcGIS WebMap (seeded by Josh's handmade EMU campus
 * WebMap item) and pre-creates hidden FeatureLayers for additional schools.
 */
function createSharedSchoolMap(schools, WebMap, FeatureLayer) {
  const baseSchool = schools.find((school) => school.map.type === "webmap");
  if (!baseSchool) {
    throw new Error("A school with a WebMap is required as the shared ArcGIS map.");
  }

  const map = new WebMap({ portalItem: { id: baseSchool.map.itemId } });
  const layersBySchool = Object.fromEntries(
    schools.map((school) => [
      school.id,
      (school.map.featureLayers || []).map(
        (layerConfig) => new FeatureLayer({ ...layerConfig, visible: false })
      ),
    ])
  );
  return { map, layersBySchool, baseSchoolId: baseSchool.id };
}

/** Toggles ArcGIS FeatureLayer visibility so only `schoolId`'s layers are active. */
function setActiveSchoolLayers(layersBySchool, schoolId) {
  Object.entries(layersBySchool).forEach(([id, layers]) => {
    layers.forEach((layer) => {
      layer.visible = id === schoolId;
    });
  });
}

/**
 * Registers all school FeatureLayers and the Attractions GraphicsLayer on the
 * shared WebMap, and ensures every FeatureLayer has a fallback popupTemplate.
 */
function configureSchoolMap(
  map,
  attractionsLayer,
  layersBySchool,
  baseSchoolId,
  getActiveSchoolId
) {
  const configureLayers = () => {
    const baseLayers = map.layers.toArray();
    const baseConfiguredLayers = layersBySchool[baseSchoolId] || [];
    baseConfiguredLayers.forEach((layer) => map.add(layer));
    layersBySchool[baseSchoolId] = [
      ...baseLayers,
      ...baseConfiguredLayers,
    ];
    Object.entries(layersBySchool).forEach(([schoolId, layers]) => {
      if (schoolId !== baseSchoolId) {
        layers.forEach((layer) => map.add(layer));
      }
    });
    setActiveSchoolLayers(layersBySchool, getActiveSchoolId());
    if (!map.layers.includes(attractionsLayer)) {
      map.add(attractionsLayer);
    }
    map.allLayers.forEach((layer) => {
      if (layer.type === "feature" && !layer.popupTemplate) {
        layer.when(() => {
          const nameField = (layer.fields || []).find(
            (field) =>
              field.type === "string" &&
              !/globalid|shape|objectid/i.test(field.name)
          );
          if (nameField) {
            layer.popupTemplate = {
              title: `{${nameField.name}}`,
              content: "{*}",
            };
          }
        });
      }
    });
  };

  if (typeof map.when === "function") {
    map.when(configureLayers);
  } else {
    configureLayers();
  }
}

// ---------------------------------------------------------------------------
// Navigation Constants & Schedule Normalization Helpers
// ---------------------------------------------------------------------------

/** Primary left-pane navigation tabs (REQUESTS is rendered separately with live count). */
const NAV_TABS = [
  { id: "Events", label: "Events" },
  { id: "Food", label: "Food" },
  { id: "Classes", label: "Classes" },
  { id: "Attractions", label: "Attractions" },
  { id: "POIs", label: "POIs" },
  { id: "Chats", label: "Chats" },
];

/** Default Banner SSB term code (Fall 2026). */
const DEFAULT_TERM_CODE = "202710";

/** Ensures every term bucket in a school's schedule map holds an array of normalized class entries. */
function normalizeSchedulesByTerm(schedules) {
  if (!schedules || typeof schedules !== "object" || Array.isArray(schedules)) {
    return {};
  }
  return Object.fromEntries(
    Object.entries(schedules).map(([termKey, list]) => [
      termKey,
      Array.isArray(list)
        ? list.map((cls) => ({ ...cls, term: cls.term || termKey }))
        : [],
    ])
  );
}

/**
 * Migrates older Firestore profile formats (`savedClasses` flat array or
 * `savedSchedulesByTerm` EMU-only map) into the multi-school `savedSchedulesBySchool` shape.
 */
function normalizeSchedulesBySchool(data, fallbackSchedules) {
  if (
    data?.savedSchedulesBySchool &&
    typeof data.savedSchedulesBySchool === "object" &&
    !Array.isArray(data.savedSchedulesBySchool)
  ) {
    return Object.fromEntries(
      Object.entries(data.savedSchedulesBySchool).map(([schoolId, schedules]) => [
        schoolId,
        normalizeSchedulesByTerm(schedules),
      ])
    );
  }

  const emuSchedules = normalizeSchedulesByTerm(data?.savedSchedulesByTerm);
  if (Object.keys(emuSchedules).length > 0) {
    return { ...fallbackSchedules, emu: emuSchedules };
  }
  if (Array.isArray(data?.savedClasses)) {
    const migratedSchedules = {};
    for (const cls of data.savedClasses) {
      const termKey = cls.term || DEFAULT_TERM_CODE;
      if (!migratedSchedules[termKey]) migratedSchedules[termKey] = [];
      migratedSchedules[termKey].push({ ...cls, term: termKey, schoolId: "emu" });
    }
    return { ...fallbackSchedules, emu: migratedSchedules };
  }
  return fallbackSchedules;
}

/** Flattens a term-keyed schedule dictionary into a single array for legacy Firestore fields. */
function flattenSchedulesByTerm(schedulesByTerm) {
  return Object.entries(schedulesByTerm || {}).flatMap(([termKey, list]) =>
    Array.isArray(list) ? list.map((c) => ({ ...c, term: c.term || termKey })) : []
  );
}

/** Resolves the fallback event location & coordinates for a school/campus pair. */
function getDefaultEventLocation(schoolData, campus) {
  return (
    schoolData.defaultEventLocation || {
      name: `${campus.name} Campus`,
      lng: campus.center[0],
      lat: campus.center[1],
    }
  );
}

/** Namespaces RSVP/XP event keys per school while keeping legacy unprefixed keys for EMU. */
function getEventProfileKey(schoolId, eventId) {
  return schoolId === "emu" ? eventId : `${schoolId}:${eventId}`;
}

/** Root Interactive Campus Map application component. */
export default function App() {
  // -------------------------------------------------------------------------
  // UI Navigation, Map Selection, Auth, Profile & Form State
  // -------------------------------------------------------------------------
  const [activeTab, setActiveTab] = useState("Events");
  const [selectedSchoolId, setSelectedSchoolId] = useState("emu");
  const [selectedCampusId, setSelectedCampusId] = useState("main");
  const [attractionRegion, setAttractionRegion] = useState(
    EMU_DATA.attractions.regions[0]?.id || ""
  );
  const [selectedAttractionId, setSelectedAttractionId] = useState(null);
  const [mapReady, setMapReady] = useState(false);
  const [blinkMarkerPos, setBlinkMarkerPos] = useState(null);
  const selectedSchool = SCHOOLS.find((school) => school.id === selectedSchoolId);
  const selectedSchoolData = SCHOOL_DATA[selectedSchoolId];
  const selectedCampus = selectedSchool.campuses.find(
    (campus) => campus.id === selectedCampusId
  );
  const campusFoodLocations = selectedSchoolData.foodLocations.filter(
    (location) => !location.campusId || location.campusId === selectedCampusId
  );
  const campusPointsOfInterest = selectedSchoolData.pointsOfInterest.filter(
    (location) => !location.campusId || location.campusId === selectedCampusId
  );

  const [user, setUser] = useState(null);
  const [authReady, setAuthReady] = useState(false);
  const [studentProfile, setStudentProfile] = useState({
    displayName: "Eagle Student",
    major: "Undecided",
    level: 5,
    xp: 65,
    attendingEventIds: [],
    claimedXpEventIds: [],
    savedSchedulesBySchool: {
      emu: {
        "202710": EMU_DATA.initialFallClasses,
        "202720": [],
      },
    },
  });

  const [events, setEvents] = useState(() =>
    EMU_DATA.seedEvents.map((e) => ({ id: e.seedId, ...e }))
  );
  const [requests, setRequests] = useState(() =>
    EMU_DATA.seedRequests.map((r) => ({ id: r.seedId, ...r }))
  );
  const [chatMessages, setChatMessages] = useState([]);

  const [selectedEventModal, setSelectedEventModal] = useState(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [toastMessage, setToastMessage] = useState(null);

  const [buddyText, setBuddyText] = useState(EMU_DATA.buddyTips[0]);
  const [voiceEnabled, setVoiceEnabled] = useState(false);
  const [meteorites, setMeteorites] = useState([]);
  const [isDestroying, setIsDestroying] = useState(false);

  const [newEventForm, setNewEventForm] = useState({
    title: "",
    time: "2026-11-25T17:00",
    badge: "Social",
    location: EMU_DATA.defaultEventLocation.name,
    lng: EMU_DATA.defaultEventLocation.lng,
    lat: EMU_DATA.defaultEventLocation.lat,
    image:
      "https://images.unsplash.com/photo-1523580494863-6f3031224c94?auto=format&fit=crop&w=600&q=80",
    desc: "",
  });

  const [newClassForm, setNewClassForm] = useState({
    course: "",
    building: EMU_DATA.academicBuildings[0]?.name || "TBA",
    room: "",
    time: "TR 11:00 AM",
  });

  const [catalogIndexBySchool, setCatalogIndexBySchool] = useState({});
  const [selectedCatalogTerm, setSelectedCatalogTerm] = useState("202710");
  const [showClassRoutes, setShowClassRoutes] = useState(false);
  const [catalogBySchool, setCatalogBySchool] = useState({});
  const [catalogLoading, setCatalogLoading] = useState(false);
  const [catalogError, setCatalogError] = useState("");
  const [classSearchQuery, setClassSearchQuery] = useState("");
  const [showManualClassForm, setShowManualClassForm] = useState(false);

  const [chatInput, setChatInput] = useState("");
  const [chatChannel, setChatChannel] = useState("#General");

  const [authMode, setAuthMode] = useState("login");
  const [authForm, setAuthForm] = useState({
    name: "",
    major: "Computer Science",
    email: "",
    password: "",
  });
  const [authError, setAuthError] = useState("");
  const [authSubmitting, setAuthSubmitting] = useState(false);

  // Mutable refs for imperative ArcGIS objects, timers, and DOM scroll anchors.
  const mapContainerRef = useRef(null);
  const selectedMapConfigRef = useRef({ school: selectedSchool, campus: selectedCampus });
  const webMapRef = useRef(null);
  const schoolLayersBySchoolRef = useRef({});
  const mapViewRef = useRef(null);
  const esriModulesRef = useRef(null);
  const attractionsLayerRef = useRef(null);
  const blinkTargetRef = useRef(null);
  const blinkTimeoutRef = useRef(null);
  const blinkSeqRef = useRef(0);
  const syncBlinkPositionRef = useRef(null);
  const mapWatchHandlesRef = useRef([]);
  const seededSchoolIdsRef = useRef(new Set());
  const chatEndRef = useRef(null);
  const classSeqRef = useRef(0);

  // Keep an always-fresh ref of school/campus so asynchronous ArcGIS AMD callbacks never read stale state.
  useEffect(() => {
    selectedMapConfigRef.current = {
      school: selectedSchool,
      campus: selectedCampus,
    };
  }, [selectedSchool, selectedCampus]);

  // Bootstrap ArcGIS JS SDK 4.30 (CSS + AMD script), instantiate the shared WebMap/MapView,
  // attach extent/size/click watchers for the locate beacon, and clean up on unmount.
  useEffect(() => {
    if (!document.getElementById("arcgis-430-css")) {
      const arcCss = document.createElement("link");
      arcCss.id = "arcgis-430-css";
      arcCss.rel = "stylesheet";
      arcCss.href = "https://js.arcgis.com/4.30/esri/themes/light/main.css";
      document.head.appendChild(arcCss);
    }

    const initArcGISMap = () => {
      if (!window.require || !mapContainerRef.current || mapViewRef.current) return;

      window.require(
        [
          "esri/WebMap",
          "esri/views/MapView",
          "esri/layers/GraphicsLayer",
          "esri/layers/FeatureLayer",
          "esri/Graphic",
          "esri/geometry/Point",
        ],
        (
          WebMap,
          MapView,
          GraphicsLayer,
          FeatureLayer,
          Graphic,
          Point
        ) => {
          if (!mapContainerRef.current || mapViewRef.current) return;

          esriModulesRef.current = {
            WebMap,
            FeatureLayer,
            GraphicsLayer,
            Graphic,
            Point,
          };

          const { campus } = selectedMapConfigRef.current;
          const {
            map: schoolMap,
            layersBySchool,
            baseSchoolId,
          } = createSharedSchoolMap(SCHOOLS, WebMap, FeatureLayer);
          schoolLayersBySchoolRef.current = layersBySchool;
          const attractionsLayer = new GraphicsLayer({ id: "attractions-layer" });
          attractionsLayerRef.current = attractionsLayer;
          configureSchoolMap(
            schoolMap,
            attractionsLayer,
            layersBySchool,
            baseSchoolId,
            () => selectedMapConfigRef.current.school.id
          );

          const view = new MapView({
            container: mapContainerRef.current,
            map: schoolMap,
            center: campus.center,
            zoom: campus.zoom,
            popupEnabled: true,
          });

          const syncBlinkPosition = () => {
            const target = blinkTargetRef.current;
            if (!target || !mapViewRef.current) {
              setBlinkMarkerPos(null);
              return;
            }
            const screenPt = mapViewRef.current.toScreen(target.point);
            if (!screenPt) {
              setBlinkMarkerPos(null);
              return;
            }
            const width = mapViewRef.current.width || 0;
            const height = mapViewRef.current.height || 0;
            const visible =
              screenPt.x >= -24 &&
              screenPt.y >= -24 &&
              screenPt.x <= width + 24 &&
              screenPt.y <= height + 24;
            setBlinkMarkerPos({
              x: screenPt.x,
              y: screenPt.y,
              visible,
              label: target.label,
              triggerKey: target.triggerKey,
            });
          };
          syncBlinkPositionRef.current = syncBlinkPosition;

          view.when(() => {
            if (view.constraints?.geometry) {
              view.constraints.geometry = null;
            }
            const extentHandle = view.watch("extent", syncBlinkPosition);
            const sizeHandle = view.watch("size", syncBlinkPosition);
            const clickHandle = view.on("click", async (event) => {
              if (!attractionsLayerRef.current) return;
              try {
                const hit = await view.hitTest(event, {
                  include: attractionsLayerRef.current,
                });
                const matched = hit.results?.find(
                  (r) => r.graphic?.attributes?.attractionId
                );
                if (matched) {
                  const { attractionId, attractionName } =
                    matched.graphic.attributes;
                  setSelectedAttractionId(attractionId);
                  if (blinkTimeoutRef.current) {
                    clearTimeout(blinkTimeoutRef.current);
                    blinkTimeoutRef.current = null;
                  }
                  blinkSeqRef.current += 1;
                  blinkTargetRef.current = {
                    point: matched.graphic.geometry,
                    label: attractionName,
                    triggerKey: blinkSeqRef.current,
                  };
                  syncBlinkPosition();
                  blinkTimeoutRef.current = setTimeout(() => {
                    blinkTargetRef.current = null;
                    setBlinkMarkerPos(null);
                    blinkTimeoutRef.current = null;
                  }, 3000);
                }
              } catch (err) {}
            });

            mapWatchHandlesRef.current = [
              extentHandle,
              sizeHandle,
              clickHandle,
            ].filter(Boolean);
            setMapReady(true);
          });

          webMapRef.current = schoolMap;
          mapViewRef.current = view;
        }
      );
    };

    if (window.require) {
      initArcGISMap();
    } else {
      let arcScript = document.getElementById("arcgis-430-js");
      if (!arcScript) {
        arcScript = document.createElement("script");
        arcScript.id = "arcgis-430-js";
        arcScript.src = "https://js.arcgis.com/4.30/";
        arcScript.async = true;
        arcScript.onload = initArcGISMap;
        document.head.appendChild(arcScript);
      } else {
        arcScript.addEventListener("load", initArcGISMap);
      }
    }

    return () => {
      if (blinkTimeoutRef.current) {
        clearTimeout(blinkTimeoutRef.current);
        blinkTimeoutRef.current = null;
      }
      mapWatchHandlesRef.current.forEach((h) => {
        try {
          h.remove();
        } catch (e) {}
      });
      mapWatchHandlesRef.current = [];
      if (mapViewRef.current) {
        mapViewRef.current.destroy();
        mapViewRef.current = null;
      }
      setMapReady(false);
    };
  }, []);

  // Sync GraphicsLayer pins whenever the user switches to/from Attractions or selects an item.
  useEffect(() => {
    if (!mapReady || !attractionsLayerRef.current || !esriModulesRef.current) return;
    const layer = attractionsLayerRef.current;
    const { Graphic, Point } = esriModulesRef.current;
    layer.removeAll();

    if (activeTab !== "Attractions") return;

    const list =
      selectedSchoolData.attractions.byRegion[attractionRegion] || [];
    const graphics = list.map((attr) => {
      const isSelected = selectedAttractionId === attr.id;
      return new Graphic({
        geometry: new Point({
          longitude: attr.lng,
          latitude: attr.lat,
        }),
        symbol: {
          type: "simple-marker",
          style: "circle",
          color: isSelected ? "#facc15" : "#006633",
          size: isSelected ? "14px" : "11px",
          outline: {
            color: isSelected ? "#004d26" : "#ffffff",
            width: isSelected ? 2.5 : 2,
          },
        },
        attributes: {
          attractionId: attr.id,
          attractionName: attr.name,
          region: attr.region,
        },
        popupTemplate: {
          title: attr.name,
          content: `
            <div style="font-size:12px;line-height:1.45;">
              <p style="margin:0 0 4px 0;font-weight:700;color:#006633;">${attr.category} • ${attr.established}</p>
              <p style="margin:0 0 6px 0;color:#4b5563;"><strong>Address:</strong> ${attr.address}</p>
              <p style="margin:0;color:#1f2937;">${attr.desc}</p>
            </div>
          `,
        },
      });
    });

    layer.addMany(graphics);
  }, [
    activeTab,
    attractionRegion,
    selectedAttractionId,
    mapReady,
    selectedSchoolData,
  ]);

  // Sign in anonymously on first load so Firestore rules (`request.auth != null`) allow guest browsing
  // while keeping guest data separate from permanent email/password student accounts.
  useEffect(() => {
    const initAuth = async () => {
      try {
        if (!auth.currentUser) {
          await signInAnonymously(auth);
        }
      } catch (err) {
        console.error("Firebase Auth bootstrap error:", err);
      }
    };

    initAuth();

    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
    });

    return () => unsubscribe();
  }, []);

  // Subscribe to the active Firebase user's private profile document (or initialize defaults on first visit).
  useEffect(() => {
    if (!user) return;

    const profileDocRef = doc(
      db,
      "artifacts",
      appId,
      "users",
      user.uid,
      "profile",
      "student_data"
    );

    const unsubProfile = onSnapshot(
      profileDocRef,
      async (docSnap) => {
        if (docSnap.exists()) {
          const data = docSnap.data();
          setStudentProfile((prev) => {
            const normalizedSchedules = normalizeSchedulesBySchool(
              data,
              prev.savedSchedulesBySchool
            );
            return {
              ...prev,
              displayName: user.displayName || data.displayName || "Eagle Student",
              major: data.major || prev.major,
              level: typeof data.level === "number" ? data.level : 5,
              xp: typeof data.xp === "number" ? data.xp : 65,
              attendingEventIds: Array.isArray(data.attendingEventIds)
                ? data.attendingEventIds
                : [],
              claimedXpEventIds: Array.isArray(data.claimedXpEventIds)
                ? data.claimedXpEventIds
                : [],
              savedSchedulesBySchool: normalizedSchedules,
            };
          });
        } else {
          const initialSchedules = {
            emu: {
              "202710": EMU_DATA.initialFallClasses,
              "202720": [],
            },
          };
          const initialProfile = {
            displayName:
              user.displayName ||
              (user.email ? user.email.split("@")[0] : "Eagle Student"),
            email: user.email || "",
            major: "Undecided",
            level: 5,
            xp: 65,
            attendingEventIds: [],
            claimedXpEventIds: [],
            savedSchedulesBySchool: initialSchedules,
            savedSchedulesByTerm: initialSchedules.emu,
            savedClasses: EMU_DATA.initialFallClasses,
          };
          await setDoc(profileDocRef, initialProfile, { merge: true });
        }
      },
      (error) => console.error("Profile listener error:", error)
    );

    return () => unsubProfile();
  }, [user]);

  // Subscribe to public school-scoped Firestore collections (events, event_requests, campus_chats),
  // seeding initial school records if the collections are empty on first load.
  useEffect(() => {
    if (!user) {
      setEvents(
        selectedSchoolId === "emu"
          ? EMU_DATA.seedEvents.map((event) => ({ id: event.seedId, ...event }))
          : []
      );
      setRequests(
        selectedSchoolId === "emu"
          ? EMU_DATA.seedRequests.map((request) => ({
              id: request.seedId,
              ...request,
            }))
          : []
      );
      setChatMessages([]);
      return;
    }

    let isActive = true;
    const schoolData = SCHOOL_DATA[selectedSchoolId];
    const schoolConfig = SCHOOLS.find((school) => school.id === selectedSchoolId);
    const collections = schoolConfig.publicDataCollections;
    const eventsColRef = collection(
      db,
      "artifacts",
      appId,
      "public",
      "data",
      collections.events
    );
    const unsubEvents = onSnapshot(
      eventsColRef,
      async (snapshot) => {
        if (!isActive) return;
        if (
          snapshot.empty &&
          !seededSchoolIdsRef.current.has(selectedSchoolId)
        ) {
          seededSchoolIdsRef.current.add(selectedSchoolId);
          for (const item of schoolData.seedEvents) {
            await setDoc(
              doc(
                db,
                "artifacts",
                appId,
                "public",
                "data",
                collections.events,
                item.seedId
              ),
              { ...item, schoolId: selectedSchoolId, createdAt: Date.now() }
            );
          }
          for (const reqItem of schoolData.seedRequests) {
            await setDoc(
              doc(
                db,
                "artifacts",
                appId,
                "public",
                "data",
                collections.eventRequests,
                reqItem.seedId
              ),
              { ...reqItem, schoolId: selectedSchoolId, createdAt: Date.now() }
            );
          }
        }
        if (!isActive) return;
        const loadedEvents = snapshot.docs.map((d) => {
          const data = d.data();
          const eventImageFix = schoolData.eventImageFix;
          if (
            eventImageFix &&
            typeof data.image === "string" &&
            data.image.includes(eventImageFix.invalidSubstring)
          ) {
            updateDoc(
              doc(
                db,
                "artifacts",
                appId,
                "public",
                "data",
                collections.events,
                d.id
              ),
              { image: eventImageFix.image }
            ).catch((error) =>
              console.error("Event image update error:", error)
            );
            return {
              id: d.id,
              ...data,
              schoolId: data.schoolId || selectedSchoolId,
              image: eventImageFix.image,
            };
          }
          return {
            id: d.id,
            ...data,
            schoolId: data.schoolId || selectedSchoolId,
          };
        });
        loadedEvents.sort((a, b) => new Date(a.time) - new Date(b.time));
        setEvents(loadedEvents);
      },
      (error) => console.error("Events listener error:", error)
    );

    const requestsColRef = collection(
      db,
      "artifacts",
      appId,
      "public",
      "data",
      collections.eventRequests
    );
    const unsubRequests = onSnapshot(
      requestsColRef,
      (snapshot) => {
        if (!isActive) return;
        const loadedReqs = snapshot.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            ...data,
            schoolId: data.schoolId || selectedSchoolId,
          };
        });
        loadedReqs.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
        setRequests(loadedReqs);
      },
      (error) => console.error("Requests listener error:", error)
    );

    const chatsColRef = collection(
      db,
      "artifacts",
      appId,
      "public",
      "data",
      collections.chats
    );
    const unsubChats = onSnapshot(
      chatsColRef,
      (snapshot) => {
        if (!isActive) return;
        const loadedChats = snapshot.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            ...data,
            schoolId: data.schoolId || selectedSchoolId,
          };
        });
        loadedChats.sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0));
        setChatMessages(loadedChats);
      },
      (error) => console.error("Chats listener error:", error)
    );

    return () => {
      isActive = false;
      unsubEvents();
      unsubRequests();
      unsubChats();
    };
  }, [user, selectedSchoolId]);

  // Auto-scroll the campus chat feed to the newest message whenever the Chats tab is visible.
  useEffect(() => {
    if (activeTab === "Chats" && chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [chatMessages, activeTab]);

  // Lazy-load the active school's static catalog index and per-term section JSON when Classes is opened.
  useEffect(() => {
    if (activeTab !== "Classes") return;
    const catalogConfig = selectedSchool.catalog;
    if (!catalogConfig?.indexUrl) {
      setCatalogError("");
      setCatalogLoading(false);
      return;
    }

    let cancelled = false;

    const loadCatalog = async () => {
      try {
        setCatalogError("");
        let idx = catalogIndexBySchool[selectedSchoolId];
        if (!idx) {
          setCatalogLoading(true);
          const res = await fetch(catalogConfig.indexUrl);
          if (!res.ok) {
            throw new Error(`Failed to load ${selectedSchool.shortName} catalog index`);
          }
          idx = await res.json();
          if (cancelled) return;
          setCatalogIndexBySchool((prev) => ({
            ...prev,
            [selectedSchoolId]: idx,
          }));
          const preferred =
            idx.terms?.find((t) => t.term === selectedCatalogTerm)?.term ||
            idx.terms?.[0]?.term;
          if (preferred && preferred !== selectedCatalogTerm) {
            setSelectedCatalogTerm(preferred);
            return;
          }
        }

        if (
          selectedCatalogTerm &&
          idx.terms?.some((term) => term.term === selectedCatalogTerm) &&
          !catalogBySchool[selectedSchoolId]?.[selectedCatalogTerm]
        ) {
          setCatalogLoading(true);
          const term = idx.terms.find((item) => item.term === selectedCatalogTerm);
          const indexUrl = new URL(catalogConfig.indexUrl, window.location.origin);
          const termUrl = new URL(
            term.file || `classes-${selectedCatalogTerm}.json`,
            indexUrl
          );
          const termRes = await fetch(termUrl);
          if (!termRes.ok) {
            throw new Error(`Failed to load classes for term ${selectedCatalogTerm}`);
          }
          const termData = await termRes.json();
          if (cancelled) return;
          setCatalogBySchool((prev) => ({
            ...prev,
            [selectedSchoolId]: {
              ...prev[selectedSchoolId],
              [selectedCatalogTerm]: termData.sections || [],
            },
          }));
        }
      } catch (err) {
        if (!cancelled) {
          console.error("Catalog load error:", err);
          setCatalogError(
            `Unable to load the ${selectedSchool.shortName} class catalog right now.`
          );
        }
      } finally {
        if (!cancelled) setCatalogLoading(false);
      }
    };

    loadCatalog();
    return () => {
      cancelled = true;
    };
  }, [
    activeTab,
    selectedSchool,
    selectedSchoolId,
    selectedCatalogTerm,
    catalogIndexBySchool,
    catalogBySchool,
  ]);

  // -------------------------------------------------------------------------
  // Feedback, Swoop Buddy Speech Synthesis & XP Gamification Handlers
  // -------------------------------------------------------------------------

  /** Displays a transient toast notification for 3.5 seconds. */
  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3500);
  };

  /** Updates Swoop Buddy's speech bubble and optionally reads it aloud via Web Speech API. */
  const buddySay = (text) => {
    setBuddyText(text);
    if (voiceEnabled && typeof window !== "undefined" && "speechSynthesis" in window) {
      try {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.pitch = 1.18;
        utterance.rate = 1.03;
        window.speechSynthesis.speak(utterance);
      } catch (e) {}
    }
  };

  /** Enables/mutes Swoop Buddy text-to-speech and cancels active utterances when muted. */
  const toggleVoice = () => {
    setVoiceEnabled((prev) => {
      const next = !prev;
      if (!next && typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
      return next;
    });
  };

  /** Cycles a random school-specific campus tip in Swoop Buddy when clicked. */
  const handleBuddyClick = () => {
    const tips = selectedSchoolData.buddyTips;
    if (tips.length > 0) {
      buddySay(tips[Math.floor(Math.random() * tips.length)]);
    }
  };

  /** Adds XP to the student's profile, rolls over 100-XP level thresholds, and persists to Firestore. */
  const awardXP = async (amount, customMessage) => {
    let nextXP = studentProfile.xp + amount;
    let nextLevel = studentProfile.level;

    while (nextXP >= 100) {
      nextLevel += 1;
      nextXP -= 100;
    }

    const leveledUp = nextLevel > studentProfile.level;

    setStudentProfile((prev) => ({
      ...prev,
      xp: nextXP,
      level: nextLevel,
    }));

    if (leveledUp) {
      buddySay(`LEVEL UP! You reached Eagle Level ${nextLevel}! 🎉`);
      showToast(`🎉 Level Up! You are now Level ${nextLevel}!`);
    } else if (customMessage) {
      buddySay(customMessage);
    }

    if (user) {
      try {
        const profileRef = doc(
          db,
          "artifacts",
          appId,
          "users",
          user.uid,
          "profile",
          "student_data"
        );
        await setDoc(profileRef, { xp: nextXP, level: nextLevel }, { merge: true });
      } catch (err) {
        console.error("Failed to persist XP:", err);
      }
    }
  };

  // -------------------------------------------------------------------------
  // Map Beacon, School/Campus Switcher & Feature Locate Handlers
  // -------------------------------------------------------------------------

  /** Clears any active pulsing beacon overlay and pending auto-hide timeout. */
  const clearBlinkMarker = () => {
    if (blinkTimeoutRef.current) {
      clearTimeout(blinkTimeoutRef.current);
      blinkTimeoutRef.current = null;
    }
    blinkTargetRef.current = null;
    setBlinkMarkerPos(null);
  };

  /** Activates a timed pulsing screen-space beacon over an ArcGIS map point. */
  const triggerBlinkAtPoint = (point, label, durationMs = 3000) => {
    if (!point) return;
    if (blinkTimeoutRef.current) {
      clearTimeout(blinkTimeoutRef.current);
      blinkTimeoutRef.current = null;
    }
    blinkSeqRef.current += 1;
    blinkTargetRef.current = {
      point,
      label,
      triggerKey: blinkSeqRef.current,
    };
    syncBlinkPositionRef.current?.();
    blinkTimeoutRef.current = setTimeout(() => {
      blinkTargetRef.current = null;
      setBlinkMarkerPos(null);
      blinkTimeoutRef.current = null;
    }, durationMs);
  };

  /** Switches active university, resets school-scoped forms/selections, and pans ArcGIS MapView. */
  const handleSchoolChange = (schoolId) => {
    const school = SCHOOLS.find((item) => item.id === schoolId);
    if (!school) return;

    const campus = school.campuses.find(
      (item) => item.id === school.defaultCampusId
    );
    const schoolData = SCHOOL_DATA[school.id];
    const defaultEventLocation = getDefaultEventLocation(schoolData, campus);
    setSelectedSchoolId(school.id);
    setSelectedCampusId(campus.id);
    setNewEventForm((current) => ({
      ...current,
      location: defaultEventLocation.name,
      lng: defaultEventLocation.lng,
      lat: defaultEventLocation.lat,
    }));
    setNewClassForm((current) => ({
      ...current,
      building: schoolData.academicBuildings[0]?.name || "TBA",
      room: "",
    }));
    setAttractionRegion(
      schoolData.attractions.regions[0]?.id || ""
    );
    setSelectedCatalogTerm(
      catalogIndexBySchool[school.id]?.terms?.[0]?.term ||
        Object.keys(studentProfile.savedSchedulesBySchool?.[school.id] || {})[0] ||
        DEFAULT_TERM_CODE
    );
    setSelectedAttractionId(null);
    setSelectedEventModal(null);
    setClassSearchQuery("");
    setShowManualClassForm(false);
    setShowClassRoutes(false);
    setEvents([]);
    setRequests([]);
    setChatMessages([]);
    setChatInput("");
    clearBlinkMarker();
    mapViewRef.current?.closePopup();
    if (mapViewRef.current && esriModulesRef.current) {
      const { Point } = esriModulesRef.current;
      setActiveSchoolLayers(schoolLayersBySchoolRef.current, school.id);
      const view = mapViewRef.current;
      const target = {
        center: new Point({
          longitude: campus.center[0],
          latitude: campus.center[1],
        }),
        zoom: campus.zoom,
      };
      view
        .when()
        .then(() => {
          if (mapViewRef.current !== view) return;
          return view.goTo(target, { duration: 900 }).catch((error) => {
            console.error("ArcGIS campus navigation error:", error);
          });
        })
        .catch((error) => {
          console.error("ArcGIS map initialization error:", error);
        });
      buddySay(`Showing the ${campus.name} map.`);
    }
  };

  /** Pans/zooms the ArcGIS MapView to the selected campus within the current university. */
  const handleCampusChange = (campusId) => {
    const campus = selectedSchool.campuses.find((item) => item.id === campusId);
    if (!campus) return;
    const defaultEventLocation = getDefaultEventLocation(
      selectedSchoolData,
      campus
    );
    setSelectedCampusId(campus.id);
    setNewEventForm((current) => ({
      ...current,
      location: defaultEventLocation.name,
      lng: defaultEventLocation.lng,
      lat: defaultEventLocation.lat,
    }));
    setSelectedAttractionId(null);
    clearBlinkMarker();
    mapViewRef.current?.closePopup();
    if (mapViewRef.current) {
      mapViewRef.current.goTo(
        { center: campus.center, zoom: campus.zoom },
        { duration: 900 }
      );
      buddySay(`Zoomed map to ${campus.name}!`);
    }
  };

  /** Switches the Attractions sub-region (e.g., Campus vs. Ypsi) and flies the map to its center. */
  const handleAttractionRegionChange = (regionId) => {
    setAttractionRegion(regionId);
    setSelectedAttractionId(null);
    clearBlinkMarker();
    const regionCfg = selectedSchoolData.attractions.regions.find(
      (region) => region.id === regionId
    );
    if (!regionCfg) return;
    if (mapViewRef.current && regionCfg) {
      mapViewRef.current.closePopup();
      mapViewRef.current.goTo(
        { center: regionCfg.mapCenter, zoom: regionCfg.mapZoom },
        { duration: 900 }
      );
      buddySay(`Switched to ${regionCfg.label} attractions & landmarks!`);
    }
  };

  /** Focuses the map on an attraction card, opens its popup, and triggers the 3s blinking beacon. */
  const handleLocateAttraction = (attr) => {
    const regionCfg = selectedSchoolData.attractions.regions.find(
      (region) => region.id === attr.region
    );
    setSelectedAttractionId(attr.id);
    const popupContent = `
      <div style="font-size:12px;line-height:1.45;">
        <p style="margin:0 0 4px 0;font-weight:700;color:#006633;">${attr.category} • ${attr.established}</p>
        <p style="margin:0 0 6px 0;color:#4b5563;"><strong>Address:</strong> ${attr.address}</p>
        <p style="margin:0;color:#1f2937;">${attr.desc}</p>
      </div>
    `;
    handleLocateItem(attr.lng, attr.lat, attr.name, attr.name, {
      skipCampusFeatureLookup: regionCfg.skipCampusFeatureLookup,
      zoom: regionCfg.skipCampusFeatureLookup ? 16.5 : 17.5,
      regionLabel: regionCfg.label,
      popupTitle: attr.name,
      popupContent,
      triggerBlink: true,
    });
  };

  /**
   * Locates a building, event, dining spot, or POI on the ArcGIS MapView.
   * Queries visible ArcGIS FeatureLayers first (matching aliases/normalized names),
   * then falls back to `verifiedCoordinates` or the item's raw `(lng, lat)` pair.
   */
  const handleLocateItem = async (lng, lat, label, buildingQuery, options = {}) => {
    if (!mapViewRef.current || !webMapRef.current) {
      showToast("Map is still initializing—try again in a moment!");
      return;
    }

    const rawTarget = (buildingQuery || label || "").split("(")[0].trim();
    const lowerRaw = rawTarget.toLowerCase();

    const extraAliases = selectedSchoolData.locationAliases
      .filter((rule) => rule.needles.some((needle) => lowerRaw.includes(needle)))
      .flatMap((rule) => rule.aliases);
    const normalizedTerms = selectedSchoolData.locationQueryReplacements.map(
      ({ pattern, replacement }) => rawTarget.replace(pattern, replacement).trim()
    );

    const candidateTerms = Array.from(
      new Set([rawTarget, ...normalizedTerms, ...extraAliases].filter(Boolean))
    );

    let matchedFeature = null;

    if (!options.skipCampusFeatureLookup) {
      try {
        if (typeof webMapRef.current.when === "function") {
          await webMapRef.current.when();
        }
        const featureLayers = webMapRef.current.allLayers
          .toArray()
          .filter((l) => l.type === "feature" && l.visible);

        const normalize = (str) => str.toLowerCase().replace(/[^a-z0-9]/g, "");

        for (const layer of featureLayers) {
          if (matchedFeature) break;
          try {
            await layer.load();
            const result = await layer.queryFeatures({
              where: "1=1",
              outFields: ["*"],
              returnGeometry: true,
              outSpatialReference: mapViewRef.current.spatialReference,
            });

            const features = result.features || [];
            for (const term of candidateTerms) {
              const lowerTerm = term.toLowerCase();
              const normTerm = normalize(term);
              const found = features.find((feat) =>
                Object.values(feat.attributes || {}).some((val) => {
                  if (typeof val !== "string") return false;
                  const attrLower = val.trim().toLowerCase();
                  const normAttr = normalize(val);
                  return (
                    attrLower.includes(lowerTerm) ||
                    (attrLower.length >= 4 && lowerTerm.includes(attrLower)) ||
                    (normAttr.length >= 4 &&
                      (normAttr.includes(normTerm) || normTerm.includes(normAttr)))
                  );
                })
              );
              if (found) {
                matchedFeature = found;
                break;
              }
            }
          } catch (layerErr) {}
        }
      } catch (err) {
        console.error("ArcGIS building lookup error:", err);
      }
    }

    if (matchedFeature && matchedFeature.geometry) {
      const geom = matchedFeature.geometry;
      const centerPoint = geom.extent ? geom.extent.center : geom;
      if (options.triggerBlink) {
        triggerBlinkAtPoint(centerPoint, label);
      }
      await mapViewRef.current.goTo(
        { target: centerPoint, zoom: options.zoom ?? 18 },
        { duration: 900 }
      );
      if (options.triggerBlink) {
        syncBlinkPositionRef.current?.();
      }
      mapViewRef.current.openPopup({
        features: [matchedFeature],
        location: centerPoint,
      });
    } else {
      const verifiedMatch = options.skipCampusFeatureLookup
        ? null
        : candidateTerms
            .map((t) => selectedSchoolData.verifiedCoordinates[t.toLowerCase()])
            .find(Boolean);

      const finalLng = verifiedMatch ? verifiedMatch.lng : lng;
      const finalLat = verifiedMatch ? verifiedMatch.lat : lat;

      if (typeof finalLng === "number" && typeof finalLat === "number") {
        const PointCtor = esriModulesRef.current?.Point;
        const targetPoint = PointCtor
          ? new PointCtor({ longitude: finalLng, latitude: finalLat })
          : null;

        if (options.triggerBlink && targetPoint) {
          triggerBlinkAtPoint(targetPoint, label);
        }

        await mapViewRef.current.goTo(
          { center: [finalLng, finalLat], zoom: options.zoom ?? 18 },
          { duration: 900 }
        );

        if (options.triggerBlink && targetPoint) {
          syncBlinkPositionRef.current?.();
        }

        if (options.popupTitle && targetPoint) {
          mapViewRef.current.openPopup({
            title: options.popupTitle,
            content: options.popupContent || "",
            location: targetPoint,
          });
        }
      }
    }

    buddySay(
      options.regionLabel
        ? `Pinpointed ${label} in ${options.regionLabel}!`
        : `Pinpointed ${label} on the ${selectedSchool.shortName} campus map!`
    );
  };

  // -------------------------------------------------------------------------
  // Event RSVP, Calendar Export & Approval Queue Handlers
  // -------------------------------------------------------------------------

  /** Toggles the user's RSVP on an event, awards one-time +25 XP, and syncs Firestore counts. */
  const handleToggleAttending = async (ev) => {
    const eventProfileKey = getEventProfileKey(
      ev.schoolId || selectedSchoolId,
      ev.id
    );
    const isCurrentlyAttending =
      studentProfile.attendingEventIds.includes(eventProfileKey);
    const hasAlreadyClaimedXP =
      studentProfile.claimedXpEventIds.includes(eventProfileKey);
    const delta = isCurrentlyAttending ? -1 : 1;
    const nextCount = Math.max(0, (ev.attendingCount || 0) + delta);

    setStudentProfile((prev) => ({
      ...prev,
      attendingEventIds: isCurrentlyAttending
        ? prev.attendingEventIds.filter((id) => id !== eventProfileKey)
        : [...prev.attendingEventIds, eventProfileKey],
      claimedXpEventIds:
        !isCurrentlyAttending && !hasAlreadyClaimedXP
          ? [...prev.claimedXpEventIds, eventProfileKey]
          : prev.claimedXpEventIds,
    }));

    setEvents((prev) =>
      prev.map((item) => (item.id === ev.id ? { ...item, attendingCount: nextCount } : item))
    );

    if (selectedEventModal && selectedEventModal.id === ev.id) {
      setSelectedEventModal((prev) => ({ ...prev, attendingCount: nextCount }));
    }

    if (!isCurrentlyAttending) {
      if (!hasAlreadyClaimedXP) {
        await awardXP(25, `Awesome! You marked attending for ${ev.title}. +25 XP!`);
      } else {
        buddySay(`Welcome back to ${ev.title}! (XP already claimed for this event.)`);
      }
    } else {
      buddySay(`Removed RSVP for ${ev.title}.`);
    }

    if (user) {
      try {
        const profileRef = doc(
          db,
          "artifacts",
          appId,
          "users",
          user.uid,
          "profile",
          "student_data"
        );
        const eventRef = doc(
          db,
          "artifacts",
          appId,
          "public",
          "data",
          selectedSchool.publicDataCollections.events,
          ev.id
        );

        if (isCurrentlyAttending) {
          await updateDoc(profileRef, {
            attendingEventIds: arrayRemove(eventProfileKey),
          });
        } else {
          const profileUpdates = {
            attendingEventIds: arrayUnion(eventProfileKey),
          };
          if (!hasAlreadyClaimedXP) {
            profileUpdates.claimedXpEventIds = arrayUnion(eventProfileKey);
          }
          await updateDoc(profileRef, profileUpdates);
        }

        await updateDoc(eventRef, { attendingCount: nextCount });
      } catch (err) {
        console.error("Error syncing RSVP to Firestore:", err);
      }
    }
  };

  /** Opens a pre-filled Google Calendar event creation template in a new browser tab. */
  const addToGoogleCalendar = (ev) => {
    const startTime = new Date(ev.time).toISOString().replace(/-|:|\.\d\d\d/g, "");
    const url = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(
      ev.title
    )}&dates=${startTime}/${startTime}&details=${encodeURIComponent(
      ev.desc
    )}&location=${encodeURIComponent(ev.location)}`;
    window.open(url, "_blank", "noopener,noreferrer");
  };

  /** Submits a new event form into the active school's Firestore `eventRequests` approval queue. */
  const handleCreateEventSubmit = async (e) => {
    e.preventDefault();
    const defaultEventLocation = getDefaultEventLocation(
      selectedSchoolData,
      selectedCampus
    );
    const payload = {
      schoolId: selectedSchoolId,
      title: newEventForm.title.trim(),
      time: newEventForm.time,
      badge: newEventForm.badge,
      location: newEventForm.location.trim(),
      lng: parseFloat(newEventForm.lng) || defaultEventLocation.lng,
      lat: parseFloat(newEventForm.lat) || defaultEventLocation.lat,
      image:
        newEventForm.image.trim() ||
        "https://images.unsplash.com/photo-1523580494863-6f3031224c94?auto=format&fit=crop&w=600&q=80",
      desc: newEventForm.desc.trim(),
      submittedBy: `${studentProfile.displayName} (${studentProfile.major})`,
      createdAt: Date.now(),
    };

    try {
      await addDoc(
        collection(
          db,
          "artifacts",
          appId,
          "public",
          "data",
          selectedSchool.publicDataCollections.eventRequests
        ),
        payload
      );
      setShowCreateModal(false);
      setNewEventForm({
        title: "",
        time: "2026-11-25T17:00",
        badge: "Social",
        location: defaultEventLocation.name,
        lng: defaultEventLocation.lng,
        lat: defaultEventLocation.lat,
        image:
          "https://images.unsplash.com/photo-1523580494863-6f3031224c94?auto=format&fit=crop&w=600&q=80",
        desc: "",
      });
      setActiveTab("REQUESTS");
      showToast(`Event submitted to ${selectedSchool.shortName} REQUESTS queue!`);
      buddySay(
        `Event submitted! Approve it in the ${selectedSchool.shortName} REQUESTS tab to publish it live.`
      );
    } catch (err) {
      console.error("Failed to create event request:", err);
      showToast("Error submitting event request.");
    }
  };

  /** Publishes a pending event request to the live `events` collection and awards +30 XP. */
  const handleApproveRequest = async (req) => {
    try {
      const approvedEvent = {
        schoolId: selectedSchoolId,
        title: req.title,
        time: req.time,
        location: req.location,
        lng: req.lng,
        lat: req.lat,
        badge: req.badge,
        attendingCount: 1,
        image: req.image,
        desc: req.desc,
        createdAt: Date.now(),
      };

      await addDoc(
        collection(
          db,
          "artifacts",
          appId,
          "public",
          "data",
          selectedSchool.publicDataCollections.events
        ),
        approvedEvent
      );
      await deleteDoc(
        doc(
          db,
          "artifacts",
          appId,
          "public",
          "data",
          selectedSchool.publicDataCollections.eventRequests,
          req.id
        )
      );

      await awardXP(
        30,
        `Approved "${req.title}"! It is now live on the ${selectedSchool.shortName} map. +30 XP!`
      );
      showToast(`Approved "${req.title}" (+30 XP)`);
    } catch (err) {
      console.error("Error approving request:", err);
    }
  };

  /** Deletes a pending event request from the approval queue without publishing it. */
  const handleDeclineRequest = async (req) => {
    try {
      await deleteDoc(
        doc(
          db,
          "artifacts",
          appId,
          "public",
          "data",
          selectedSchool.publicDataCollections.eventRequests,
          req.id
        )
      );
      showToast(`Declined request "${req.title}"`);
      buddySay(`Removed "${req.title}" from the pending queue.`);
    } catch (err) {
      console.error("Error declining request:", err);
    }
  };

  // -------------------------------------------------------------------------
  // Class Schedule Persistence & Campus Chat Handlers
  // -------------------------------------------------------------------------

  /** Saves updated per-term schedules for the active school to React state and Firestore. */
  const persistTermSchedules = async (updatedSchedulesByTerm) => {
    const updatedSchedulesBySchool = {
      ...studentProfile.savedSchedulesBySchool,
      [selectedSchoolId]: updatedSchedulesByTerm,
    };
    const emuSchedules = updatedSchedulesBySchool.emu || {};
    const emuClasses = flattenSchedulesByTerm(emuSchedules);
    setStudentProfile((prev) => ({
      ...prev,
      savedSchedulesBySchool: updatedSchedulesBySchool,
    }));

    if (user) {
      try {
        const profileRef = doc(
          db,
          "artifacts",
          appId,
          "users",
          user.uid,
          "profile",
          "student_data"
        );
        await setDoc(
          profileRef,
          {
            savedSchedulesBySchool: updatedSchedulesBySchool,
            savedSchedulesByTerm: emuSchedules,
            savedClasses: emuClasses,
          },
          { merge: true }
        );
      } catch (err) {
        console.error("Error saving class schedule:", err);
      }
    }
  };

  /** Adds a manually entered class (campus building + optional room, Online, or TBA) and awards +15 XP. */
  const handleAddClass = async (e) => {
    e.preventDefault();
    if (!newClassForm.course.trim()) return;

    const isSpecialOnline = newClassForm.building === "Online";
    const isSpecialTba = newClassForm.building === "TBA";
    const buildingObj =
      isSpecialOnline || isSpecialTba
        ? null
        : selectedSchoolData.academicBuildings.find(
            (building) => building.name === newClassForm.building
          ) || selectedSchoolData.academicBuildings[0] || null;
    const isTba = isSpecialTba || (!isSpecialOnline && !buildingObj);
    const trimmedRoom =
      isSpecialOnline || isTba ? "" : (newClassForm.room || "").trim();
    const normalizedRoom = trimmedRoom ? trimmedRoom.toUpperCase() : null;

    classSeqRef.current += 1;
    const newEntry = {
      id: `cls-${classSeqRef.current}`,
      schoolId: selectedSchoolId,
      term: selectedCatalogTerm,
      course: newClassForm.course.trim().toUpperCase(),
      building: isSpecialOnline ? "Online" : isTba ? "TBA" : buildingObj.name,
      room: normalizedRoom,
      time:
        newClassForm.time.trim() ||
        (isSpecialOnline ? "Online (Asynchronous)" : isTba ? "TBA" : "TBD"),
      locationType: isSpecialOnline ? "online" : isTba ? "tba" : "campus",
      isOnline: isSpecialOnline,
      isTba,
      lng: buildingObj ? buildingObj.lng : null,
      lat: buildingObj ? buildingObj.lat : null,
    };

    const currentTermClasses =
      studentProfile.savedSchedulesBySchool?.[selectedSchoolId]?.[
        selectedCatalogTerm
      ] || [];
    const updatedSchedulesByTerm = {
      ...studentProfile.savedSchedulesBySchool?.[selectedSchoolId],
      [selectedCatalogTerm]: [...currentTermClasses, newEntry],
    };

    setNewClassForm({
      course: "",
      building: selectedSchoolData.academicBuildings[0]?.name || "TBA",
      room: "",
      time: "TR 11:00 AM",
    });
    await persistTermSchedules(updatedSchedulesByTerm);
    await awardXP(
      15,
      `Added ${newEntry.course}${newEntry.room ? ` (${newEntry.building} ${newEntry.room})` : ` (${newEntry.building})`}! +15 XP!`
    );
  };

  /** Adds a section selected from the pre-fetched Banner SSB catalog JSON and awards +15 XP. */
  const handleAddCatalogSection = async (sec) => {
    const currentTermClasses =
      studentProfile.savedSchedulesBySchool?.[selectedSchoolId]?.[
        selectedCatalogTerm
      ] || [];
    const alreadyAdded = currentTermClasses.some(
      (c) => c.crn === sec.crn && (c.term || selectedCatalogTerm) === selectedCatalogTerm
    );
    if (alreadyAdded) {
      showToast(`${sec.classId}-${sec.section} (CRN ${sec.crn}) is already in your schedule.`);
      return;
    }

    const primaryMeeting =
      sec.meetings.find((m) => m.locationType === "campus") || sec.meetings[0] || null;

    classSeqRef.current += 1;
    const newEntry = {
      id: `cls-${sec.crn}-${classSeqRef.current}`,
      schoolId: selectedSchoolId,
      crn: sec.crn,
      term: selectedCatalogTerm,
      course: sec.classId,
      title: sec.title,
      section: sec.section,
      building: primaryMeeting?.canonicalBuilding || (sec.isOnline ? "Online" : "TBA"),
      room: primaryMeeting?.room || null,
      time: sec.meetings.map((m) => m.timeDisplay).filter(Boolean).join(" • ") || "TBA",
      locationType: sec.locationType,
      isOnline: sec.isOnline,
      isTba: sec.isTba,
      lng: typeof primaryMeeting?.lng === "number" ? primaryMeeting.lng : null,
      lat: typeof primaryMeeting?.lat === "number" ? primaryMeeting.lat : null,
      meetings: sec.meetings,
    };

    const updatedSchedulesByTerm = {
      ...studentProfile.savedSchedulesBySchool?.[selectedSchoolId],
      [selectedCatalogTerm]: [...currentTermClasses, newEntry],
    };

    setClassSearchQuery("");
    await persistTermSchedules(updatedSchedulesByTerm);
    await awardXP(
      15,
      `Added ${newEntry.course}${newEntry.room ? ` (${newEntry.building} ${newEntry.room})` : ` (${newEntry.building})`}! +15 XP!`
    );
  };

  /** Removes a saved class from the active school and semester schedule. */
  const handleRemoveClass = async (classId) => {
    const currentTermClasses =
      studentProfile.savedSchedulesBySchool?.[selectedSchoolId]?.[
        selectedCatalogTerm
      ] || [];
    const updatedSchedulesByTerm = {
      ...studentProfile.savedSchedulesBySchool?.[selectedSchoolId],
      [selectedCatalogTerm]: currentTermClasses.filter((c) => c.id !== classId),
    };
    await persistTermSchedules(updatedSchedulesByTerm);
  };

  /** Posts a message to the active school/channel chat collection in Firestore and awards +5 XP. */
  const handleSendChat = async (e) => {
    e.preventDefault();
    if (!chatInput.trim()) return;

    const msgPayload = {
      schoolId: selectedSchoolId,
      channel: chatChannel,
      sender: studentProfile.displayName,
      major: studentProfile.major,
      level: studentProfile.level,
      text: chatInput.trim(),
      uid: user ? user.uid : "guest",
      createdAt: Date.now(),
    };

    setChatInput("");

    try {
      await addDoc(
        collection(
          db,
          "artifacts",
          appId,
          "public",
          "data",
          selectedSchool.publicDataCollections.chats
        ),
        msgPayload
      );
      await awardXP(5);
    } catch (err) {
      console.error("Error sending chat message:", err);
    }
  };

  // -------------------------------------------------------------------------
  // Student Account Auth & Page-Destroy Easter Egg Handlers
  // -------------------------------------------------------------------------

  /** Signs in or registers a permanent email/password student account and seeds/loads Firestore data. */
  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setAuthError("");
    setAuthSubmitting(true);

    try {
      if (authMode === "signup") {
        const cred = await createUserWithEmailAndPassword(
          auth,
          authForm.email.trim(),
          authForm.password
        );
        const displayName =
          authForm.name.trim() || authForm.email.split("@")[0] || "EMU Eagle";
        await updateProfile(cred.user, { displayName });

        const profileRef = doc(
          db,
          "artifacts",
          appId,
          "users",
          cred.user.uid,
          "profile",
          "student_data"
        );
        await setDoc(
          profileRef,
          {
            displayName,
            email: authForm.email.trim(),
            major: authForm.major || "Undecided",
            level: studentProfile.level,
            xp: studentProfile.xp,
            attendingEventIds: studentProfile.attendingEventIds,
            claimedXpEventIds: studentProfile.claimedXpEventIds,
            savedSchedulesBySchool: studentProfile.savedSchedulesBySchool,
            savedSchedulesByTerm:
              studentProfile.savedSchedulesBySchool?.emu || {},
            savedClasses: flattenSchedulesByTerm(
              studentProfile.savedSchedulesBySchool?.emu || {}
            ),
          },
          { merge: true }
        );

        setStudentProfile((prev) => ({
          ...prev,
          displayName,
          major: authForm.major || "Undecided",
        }));
        buddySay(`Welcome to EMU Info Map, ${displayName}!`);
        showToast("Student account created and signed in!");
      } else {
        await signInWithEmailAndPassword(
          auth,
          authForm.email.trim(),
          authForm.password
        );
        buddySay("Welcome back, Eagle! Your XP and RSVPs are synced.");
        showToast("Signed in to your EMU student account!");
      }

      setShowAuthModal(false);
      setAuthForm({ name: "", major: "Computer Science", email: "", password: "" });
    } catch (err) {
      setAuthError(err.message.replace("Firebase: ", ""));
    } finally {
      setAuthSubmitting(false);
    }
  };

  /** Signs out of the student account and reverts to an anonymous guest session. */
  const handleSignOut = async () => {
    try {
      await signOut(auth);
      await signInAnonymously(auth);
      showToast("Signed out of student account.");
      buddySay("Signed out! Browsing as a guest Eagle.");
    } catch (err) {
      console.error("Sign out error:", err);
    }
  };

  /** Triggers a 2.8-second screen-shake and falling meteorite animation Easter egg. */
  const triggerMeteorites = () => {
    buddySay("MAYDAY! Meteorites incoming! Campus portal core collapsing!");
    setIsDestroying(true);

    for (let i = 0; i < 16; i++) {
      setTimeout(() => {
        const id = `${Date.now()}-${Math.random()}`;
        const left =
          Math.random() * (typeof window !== "undefined" ? window.innerWidth : 1200);
        setMeteorites((prev) => [...prev, { id, left }]);

        setTimeout(() => {
          setMeteorites((prev) => prev.filter((m) => m.id !== id));
        }, 1200);
      }, i * 140);
    }

    setTimeout(() => {
      setIsDestroying(false);
    }, 2800);
  };

  const isSignedInStudent = user && !user.isAnonymous;
  const filteredChats = chatMessages.filter((m) => m.channel === chatChannel);
  const selectedEventProfileKey = selectedEventModal
    ? getEventProfileKey(
        selectedEventModal.schoolId || selectedSchoolId,
        selectedEventModal.id
      )
    : null;

  return (
    <div
      className={`bg-gray-100 font-sans h-screen flex flex-col overflow-hidden select-none ${
        isDestroying ? "portal-destroying" : ""
      }`}
    >
      {meteorites.map((m) => (
        <div
          key={m.id}
          className="emu-meteorite"
          style={{ left: `${m.left}px`, top: "-30px" }}
        />
      ))}

      {toastMessage && (
        <div className="fixed top-16 right-6 z-50 bg-emu-dark text-white px-4 py-2.5 rounded-xl shadow-2xl border border-yellow-400 text-xs font-bold flex items-center space-x-2">
          <Sparkles className="w-4 h-4 text-yellow-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Top Navigation Bar: School/Campus selectors, Tab bar, Auth, XP badge, Destroy & Settings */}
      <header className="bg-emu-green text-white shadow-lg z-20">
        <div className="max-w-full mx-auto px-4 lg:px-6 py-3 flex flex-wrap justify-between items-center gap-3">
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <GraduationCap className="w-7 h-7 text-yellow-400" />
              <span className="font-bold text-xl tracking-wide">
                {selectedSchool.shortName} Info Map
              </span>
            </div>
            <select
              aria-label="Select school"
              value={selectedSchoolId}
              onChange={(e) => handleSchoolChange(e.target.value)}
              className="bg-emu-dark text-white text-xs sm:text-sm py-1.5 px-3 rounded border border-green-600 focus:outline-none"
            >
              {SCHOOLS.map((school) => (
                <option key={school.id} value={school.id}>
                  {school.name}
                </option>
              ))}
            </select>
            <select
              aria-label="Select campus"
              value={selectedCampusId}
              onChange={(e) => handleCampusChange(e.target.value)}
              className="bg-emu-dark text-white text-xs sm:text-sm py-1.5 px-3 rounded border border-green-600 focus:outline-none"
            >
              {selectedSchool.campuses.map((campus) => (
                <option key={campus.id} value={campus.id}>
                  {campus.name}
                </option>
              ))}
            </select>
          </div>

          <nav className="flex items-center space-x-1 overflow-x-auto">
            {NAV_TABS.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-3.5 py-2 rounded-t-lg text-xs sm:text-sm transition-colors ${
                    isActive
                      ? "bg-emu-dark text-white font-semibold border-b-2 border-yellow-400"
                      : "hover:bg-emu-dark text-green-100"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
            <button
              onClick={() => setActiveTab("REQUESTS")}
              className={`px-3.5 py-2 rounded-t-lg text-xs sm:text-sm font-bold flex items-center space-x-1.5 transition-colors ${
                activeTab === "REQUESTS"
                  ? "bg-yellow-400 text-emu-dark ring-2 ring-white"
                  : "bg-yellow-500 hover:bg-yellow-600 text-emu-dark"
              }`}
            >
              <Bell className="w-4 h-4" />
              <span>REQUESTS ({requests.length})</span>
            </button>
          </nav>

          <div className="flex items-center space-x-3">
            {!authReady ? (
              <span className="text-xs text-green-200 px-2">Connecting...</span>
            ) : isSignedInStudent ? (
              <div className="flex items-center space-x-2 bg-emu-dark px-3 py-1.5 rounded-full border border-green-500/60">
                <UserCircle className="w-4 h-4 text-yellow-400" />
                <span className="text-xs font-semibold max-w-[110px] truncate">
                  {studentProfile.displayName}
                </span>
                <button
                  onClick={handleSignOut}
                  title="Sign Out"
                  className="text-green-200 hover:text-white ml-1"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <button
                onClick={() => setShowAuthModal(true)}
                className="flex items-center space-x-1.5 bg-emu-dark hover:bg-green-900 px-3 py-1.5 rounded-full border border-yellow-400/60 text-xs font-bold text-yellow-300 transition-colors"
              >
                <UserCircle className="w-4 h-4" />
                <span>Sign In / Sign Up</span>
              </button>
            )}

            <div className="flex items-center bg-emu-dark px-3 py-1 rounded-full border border-yellow-400/50">
              <Trophy className="w-4 h-4 text-yellow-400 mr-2" />
              <div>
                <div className="text-xs font-bold leading-none text-yellow-400">
                  LVL <span>{studentProfile.level}</span>
                </div>
                <div className="w-16 bg-gray-700 h-1.5 rounded-full mt-1 overflow-hidden">
                  <div
                    className="bg-yellow-400 h-full transition-all duration-300"
                    style={{ width: `${Math.min(100, studentProfile.xp)}%` }}
                  />
                </div>
              </div>
            </div>

            <button
              onClick={triggerMeteorites}
              className="px-2.5 py-1.5 bg-red-600 hover:bg-red-700 text-white rounded text-xs font-bold uppercase tracking-wider transition-colors shadow flex items-center space-x-1"
              title="Destroy Page"
            >
              <Flame className="w-3.5 h-3.5" />
              <span>Destroy</span>
            </button>

            <button
              onClick={() => setShowSettingsModal(true)}
              className="text-green-100 hover:text-white p-1"
              title="Portal Settings"
            >
              <Settings className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Split-Pane Workspace: Left content tabs (50%) + Right ArcGIS MapView (50%) */}
      <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
        {/* Left Pane: Active Tab Content */}
        <div className="w-full md:w-1/2 p-5 overflow-y-auto emu-scrollbar border-r border-gray-200 bg-gray-50 flex flex-col">
          {activeTab === "Events" && (
            <>
              <div className="flex justify-between items-center mb-5">
                <div className="flex items-center space-x-3">
                  <h2 className="text-2xl font-extrabold text-emu-dark tracking-tight">
                    EVENTS
                  </h2>
                  <span className="text-xs bg-emu-light text-emu-green font-bold px-2.5 py-1 rounded-full">
                    {selectedSchool.shortName} Campus
                  </span>
                </div>
                <button
                  onClick={() => setShowCreateModal(true)}
                  className="px-4 py-2 bg-emu-green hover:bg-emu-dark text-white rounded-lg font-bold text-sm shadow flex items-center space-x-2 transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  <span>Create Event</span>
                </button>
              </div>

              <div className="space-y-4 flex-1 pb-20">
                {events.length === 0 ? (
                  <p className="rounded-xl border border-gray-200 bg-white p-8 text-center text-sm text-gray-500">
                    No {selectedSchool.shortName} events have been posted yet.
                    Create an event request to get things started.
                  </p>
                ) : (
                  events.map((ev) => {
                  const eventProfileKey = getEventProfileKey(
                    ev.schoolId || selectedSchoolId,
                    ev.id
                  );
                  const isAttending =
                    studentProfile.attendingEventIds.includes(eventProfileKey);
                  const isXpClaimed =
                    studentProfile.claimedXpEventIds.includes(eventProfileKey);
                  return (
                    <div
                      key={ev.id}
                      className="bg-white rounded-xl shadow-md border border-gray-200 overflow-hidden relative flex flex-col lg:flex-row hover:shadow-lg transition-shadow"
                    >
                      <div className="relative lg:w-2/5 h-44 lg:h-auto">
                        <img
                          src={ev.image}
                          alt={ev.title}
                          className="w-full h-full object-cover"
                        />
                        <span className="absolute badge-pop bg-yellow-400 text-emu-dark font-extrabold text-[10px] px-2.5 py-1 rounded-full shadow border border-white uppercase tracking-wider">
                          {ev.badge}
                        </span>
                        <div className="absolute bottom-2 left-2 flex space-x-2">
                          <button
                            onClick={() => addToGoogleCalendar(ev)}
                            className="bg-black/65 hover:bg-black text-white p-1.5 rounded-lg text-xs backdrop-blur-sm"
                            title="Save to Google Calendar"
                          >
                            <CalendarPlus className="w-3.5 h-3.5" />
                          </button>
                          <div className="bg-black/65 text-white px-2 py-1 rounded-lg text-xs backdrop-blur-sm flex items-center space-x-1">
                            <Users className="w-3.5 h-3.5" />
                            <span>{ev.attendingCount}</span>
                          </div>
                        </div>
                      </div>

                      <div className="p-4 lg:w-3/5 flex flex-col justify-between">
                        <div>
                          <div className="flex justify-between items-start gap-2 mb-1">
                            <h3 className="font-bold text-gray-900 text-base">
                              {ev.title}
                            </h3>
                            {isXpClaimed && (
                              <span className="shrink-0 inline-flex items-center space-x-1 text-[10px] font-bold bg-emu-light text-emu-green px-2 py-0.5 rounded-full border border-green-200">
                                <Sparkles className="w-2.5 h-2.5" />
                                <span>XP Claimed</span>
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-emu-green font-semibold mb-1 flex items-center">
                            <Clock className="w-3.5 h-3.5 mr-1" />
                            {new Date(ev.time).toLocaleString()}
                          </p>
                          <p className="text-xs text-gray-500 mb-3 flex items-center">
                            <MapPin className="w-3.5 h-3.5 mr-1" />
                            {ev.location}
                          </p>
                        </div>

                        <div className="flex space-x-2 pt-2 border-t border-gray-100">
                          <button
                            onClick={() => setSelectedEventModal(ev)}
                            className="px-3 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-bold rounded"
                          >
                            Details
                          </button>
                          <button
                            onClick={() =>
                              handleLocateItem(ev.lng, ev.lat, ev.title, ev.location)
                            }
                            className="px-3 py-1.5 bg-gray-100 hover:bg-gray-200 text-emu-green text-xs font-bold rounded"
                          >
                            Locate
                          </button>
                          <button
                            onClick={() => handleToggleAttending(ev)}
                            className={`flex-1 py-1.5 ${
                              isAttending ? "bg-yellow-500 text-emu-dark" : "bg-emu-green text-white"
                            } hover:opacity-90 text-xs font-black rounded tracking-wider shadow`}
                          >
                            {isAttending ? "You're attending!" : "Attend?"}
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                  })
                )}
              </div>
            </>
          )}

          {activeTab === "Food" && (
            <div className="space-y-4 pb-20">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center space-x-2">
                  <Utensils className="w-6 h-6 text-emu-green" />
                  <h2 className="text-2xl font-extrabold text-emu-dark">
                    CAMPUS FOOD & DINING
                  </h2>
                </div>
                <span className="text-xs bg-orange-100 text-orange-800 font-bold px-2.5 py-1 rounded-full">
                  {campusFoodLocations.length} Locations
                </span>
              </div>

              {campusFoodLocations.length === 0 ? (
                <p className="text-sm text-gray-500">
                  No food locations are configured for {selectedCampus.name} yet.
                </p>
              ) : campusFoodLocations.map((spot) => (
                <div
                  key={spot.id}
                  className="bg-white rounded-xl p-4 shadow-sm border border-gray-200 hover:shadow-md transition-shadow"
                >
                  <div className="flex justify-between items-start mb-1">
                    <div>
                      <h3 className="font-bold text-gray-900 text-base">{spot.name}</h3>
                      <p className="text-xs text-gray-500">{spot.address}</p>
                    </div>
                    <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-orange-100 text-orange-800">
                      {spot.tag}
                    </span>
                  </div>
                  <p className="text-xs text-gray-700 my-2 leading-relaxed">
                    {spot.highlights}
                  </p>
                  {spot.sourceUrl && (
                    <a
                      href={spot.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs font-semibold text-emu-green hover:underline"
                    >
                      Official details
                    </a>
                  )}
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-gray-100 text-xs">
                    <div className="space-y-0.5">
                      <p className="font-semibold text-emu-green flex items-center">
                        <Clock className="w-3.5 h-3.5 mr-1" />
                        {spot.hours}
                      </p>
                      <p className="text-gray-500">{spot.payment}</p>
                    </div>
                    <button
                      onClick={() =>
                        handleLocateItem(spot.lng, spot.lat, spot.name, spot.name)
                      }
                      className="px-3 py-1.5 bg-emu-green hover:bg-emu-dark text-white font-bold rounded-lg flex items-center space-x-1"
                    >
                      <MapPin className="w-3.5 h-3.5" />
                      <span>Locate</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === "Classes" && (() => {
            const schoolSchedules =
              studentProfile.savedSchedulesBySchool?.[selectedSchoolId] || {};
            const catalogIndex = catalogIndexBySchool[selectedSchoolId];
            const catalogTerms = catalogIndex?.terms || [];
            const availableTerms = catalogTerms.length
              ? catalogTerms
              : Object.keys(schoolSchedules).map((term) => ({
                  term,
                  termDesc: term,
                }));
            const activeTermMeta =
              availableTerms.find((t) => t.term === selectedCatalogTerm) ||
              availableTerms[0] || {
                term: selectedCatalogTerm,
                termDesc: "Selected term",
              };
            const activeTermClasses =
              schoolSchedules[selectedCatalogTerm] || [];
            const schoolCatalog = catalogBySchool[selectedSchoolId] || {};
            const canSearchCatalog = Boolean(selectedSchool.catalog?.indexUrl);
            const catalogResources = selectedSchool.catalog?.resources || [];
            const emptyClassScheduleMessage = canSearchCatalog
              ? "Search above to add classes."
              : catalogResources.length > 0
                ? "Use the official course resources above; in-app class entry is not configured."
                : "In-app class entry is not configured for this school yet.";

            return (
            <div className="space-y-5 pb-20">
              <div className="flex items-center space-x-2">
                <BookOpen className="w-6 h-6 text-emu-green" />
                <h2 className="text-2xl font-extrabold text-emu-dark">
                  CLASSES{selectedSchoolId === "emu" && " & ACADEMIC BUILDINGS"}
                </h2>
              </div>

              <div className="bg-white rounded-xl p-4 shadow-sm border border-green-200">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <h3 className="text-sm font-extrabold text-emu-dark">
                    My {selectedSchool.shortName} Class Schedule (+15 XP per class)
                  </h3>
                  {selectedSchoolId === "emu" && (
                    <button
                      type="button"
                      aria-pressed={showClassRoutes}
                      onClick={() => setShowClassRoutes((prev) => !prev)}
                      className="ml-auto px-3 py-2 bg-emu-green hover:bg-emu-dark text-white text-xs font-bold rounded-lg flex items-center gap-1"
                    >
                      <Navigation className="w-4 h-4" />
                      {showClassRoutes ? "Class Schedule" : "Class Routes"}
                    </button>
                  )}
                  <div className="flex items-center gap-3">
                    <div
                      className="inline-flex bg-gray-100 p-0.5 rounded-lg border border-gray-200"
                      role="tablist"
                      aria-label="Semester Switcher"
                    >
                      {availableTerms.map((t) => {
                        const isActive = t.term === selectedCatalogTerm;
                        const count = (schoolSchedules[t.term] || []).length;
                        return (
                          <button
                            key={t.term}
                            type="button"
                            role="tab"
                            aria-selected={isActive}
                            onClick={() => setSelectedCatalogTerm(t.term)}
                            className={`px-2.5 py-1 rounded-md text-[11px] font-bold transition-colors ${
                              isActive
                                ? "bg-emu-green text-white shadow-sm"
                                : "text-gray-600 hover:text-emu-dark"
                            }`}
                          >
                            {t.termDesc} ({count})
                          </button>
                        );
                      })}
                    </div>
                    {selectedSchool.catalog?.manualEntry && !showClassRoutes && (
                      <button
                        type="button"
                        onClick={() => setShowManualClassForm((prev) => !prev)}
                        className="text-xs font-bold text-emu-green hover:underline"
                      >
                        {showManualClassForm ? "Hide manual entry" : "Or add manually"}
                      </button>
                    )}
                  </div>
                </div>

                {showClassRoutes ? (
                  <ClassRoutes
                    key={selectedCatalogTerm}
                    savedClasses={activeTermClasses}
                    termLabel={activeTermMeta.termDesc}
                    onBack={() => setShowClassRoutes(false)}
                  />
                ) : (
                  <>
                    {canSearchCatalog && (
                      <div className="mb-3">
                        <input
                          type="text"
                          placeholder={`Search ${activeTermMeta.termDesc} classes (e.g. COSC 411, CRN, title)...`}
                          value={classSearchQuery}
                          onChange={(e) => setClassSearchQuery(e.target.value)}
                          className="w-full px-2.5 py-1.5 border rounded-lg text-xs focus:ring-2 focus:ring-emu-green outline-none"
                        />
                      </div>
                    )}

                    {catalogLoading && (
                      <p className="text-xs text-gray-500 mb-2">
                        Loading {selectedSchool.shortName} class catalog...
                      </p>
                    )}
                    {catalogError && (
                      <p className="text-xs text-red-600 mb-2">{catalogError}</p>
                    )}
                    {!canSearchCatalog && (
                      <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-lg p-2 mb-3">
                        In-app {selectedSchool.shortName} course search is not configured.
                        {catalogResources.length > 0
                          ? " Use the official resources below to browse courses."
                          : " An authorized data source is needed before course information can be imported."}
                      </p>
                    )}

                    {catalogResources.length > 0 && (
                      <div className="mb-3 grid gap-2 sm:grid-cols-2">
                        {catalogResources.map((resource) => (
                          <a
                            key={resource.url}
                            href={resource.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="rounded-lg border border-gray-200 bg-gray-50 p-3 hover:border-green-300 hover:bg-green-50"
                          >
                            <span className="block text-xs font-bold text-emu-dark">
                              {resource.label}
                            </span>
                            <span className="mt-1 block text-[11px] text-gray-600">
                              {resource.description}
                            </span>
                          </a>
                        ))}
                      </div>
                    )}

                    {canSearchCatalog &&
                      classSearchQuery.trim().length >= 2 &&
                      !catalogLoading && (
                      <div className="max-h-60 overflow-y-auto emu-scrollbar border border-gray-200 rounded-lg divide-y divide-gray-100 mb-3">
                        {(() => {
                          const rawQ = classSearchQuery.trim().toLowerCase();
                          const compactQ = rawQ.replace(/\s+/g, "");
                          const sections = schoolCatalog[selectedCatalogTerm] || [];
                          const matches = sections
                            .filter((sec) => {
                              const idCompact = sec.classId.toLowerCase().replace(/\s+/g, "");
                              return (
                                idCompact.includes(compactQ) ||
                                sec.classId.toLowerCase().includes(rawQ) ||
                                sec.crn.includes(rawQ) ||
                                sec.title.toLowerCase().includes(rawQ) ||
                                sec.meetings.some((m) =>
                                  (m.canonicalBuilding || "").toLowerCase().includes(rawQ)
                                )
                              );
                            })
                            .slice(0, 20);

                          if (matches.length === 0) {
                            return (
                              <p className="text-xs text-gray-400 p-3 text-center">
                                No matching classes found in this term.
                              </p>
                            );
                          }

                          return matches.map((sec) => {
                            const primary =
                              sec.meetings.find((m) => m.locationType === "campus") ||
                              sec.meetings[0];
                            return (
                              <div
                                key={sec.crn}
                                className="flex items-center justify-between gap-2 p-2.5 hover:bg-gray-50 text-xs"
                              >
                                <div className="min-w-0">
                                  <div className="flex flex-wrap items-center gap-1.5">
                                    <span className="font-bold text-emu-dark">
                                      {sec.classId}-{sec.section}
                                    </span>
                                    <span className="text-[10px] text-gray-400">
                                      CRN {sec.crn}
                                    </span>
                                    {sec.status &&
                                      sec.status.toLowerCase() !== "open" && (
                                        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-rose-100 text-rose-800">
                                          {sec.status}
                                        </span>
                                      )}
                                    {sec.isOnline ? (
                                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-blue-100 text-blue-800">
                                        Online
                                      </span>
                                    ) : sec.isTba ? (
                                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-100 text-amber-800">
                                        TBA
                                      </span>
                                    ) : sec.locationType === "off-campus" ? (
                                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-gray-100 text-gray-700">
                                        Off-Campus
                                      </span>
                                    ) : (
                                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-green-100 text-emu-dark">
                                        {primary?.canonicalBuilding}
                                        {primary?.room ? ` ${primary.room}` : ""}
                                      </span>
                                    )}
                                  </div>
                                  <p className="text-gray-700 truncate">{sec.title}</p>
                                  <p className="text-[11px] text-gray-500">
                                    {sec.meetings.map((m) => m.timeDisplay).join(" • ")}
                                  </p>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => handleAddCatalogSection(sec)}
                                  className="shrink-0 px-2.5 py-1 bg-emu-green hover:bg-emu-dark text-white text-xs font-bold rounded-lg"
                                >
                                  Add
                                </button>
                              </div>
                            );
                          });
                        })()}
                      </div>
                    )}

                    {selectedSchool.catalog?.manualEntry && showManualClassForm && (
                      <form
                        onSubmit={handleAddClass}
                        className="grid grid-cols-1 sm:grid-cols-5 gap-2 mb-3 pt-2 border-t border-gray-100"
                      >
                        <input
                          type="text"
                          placeholder="Course (e.g. COSC 481)"
                          value={newClassForm.course}
                          onChange={(e) =>
                            setNewClassForm({ ...newClassForm, course: e.target.value })
                          }
                          required
                          className="px-2.5 py-1.5 border rounded-lg text-xs focus:ring-2 focus:ring-emu-green outline-none"
                        />
                        <select
                          value={newClassForm.building}
                          onChange={(e) => {
                            const nextBuilding = e.target.value;
                            const isSpecial =
                              nextBuilding === "Online" || nextBuilding === "TBA";
                            setNewClassForm({
                              ...newClassForm,
                              building: nextBuilding,
                              room: isSpecial ? "" : newClassForm.room,
                            });
                          }}
                          className="px-2.5 py-1.5 border rounded-lg text-xs focus:ring-2 focus:ring-emu-green outline-none"
                        >
                          {selectedSchoolData.academicBuildings.map((b) => (
                            <option key={b.id} value={b.name}>
                              {b.name}
                            </option>
                          ))}
                          <option value="Online">Online (No Physical Building)</option>
                          <option value="TBA">TBA (Location Pending)</option>
                        </select>
                        <input
                          type="text"
                          placeholder="Room (optional, e.g. 503)"
                          value={newClassForm.room}
                          disabled={
                            newClassForm.building === "Online" ||
                            newClassForm.building === "TBA"
                          }
                          onChange={(e) =>
                            setNewClassForm({ ...newClassForm, room: e.target.value })
                          }
                          className="px-2.5 py-1.5 border rounded-lg text-xs focus:ring-2 focus:ring-emu-green outline-none disabled:bg-gray-100 disabled:text-gray-400"
                        />
                        <input
                          type="text"
                          placeholder="Days/Time"
                          value={newClassForm.time}
                          onChange={(e) =>
                            setNewClassForm({ ...newClassForm, time: e.target.value })
                          }
                          className="px-2.5 py-1.5 border rounded-lg text-xs focus:ring-2 focus:ring-emu-green outline-none"
                        />
                        <button
                          type="submit"
                          className="px-3 py-1.5 bg-emu-green hover:bg-emu-dark text-white text-xs font-bold rounded-lg flex items-center justify-center space-x-1"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Add</span>
                        </button>
                      </form>
                    )}

                    <ClassScheduleTimeline
                      key={selectedCatalogTerm}
                      savedClasses={activeTermClasses}
                      termLabel={activeTermMeta.termDesc}
                      parseRoomFloor={selectedSchoolData.parseRoomFloor}
                      emptyStateMessage={emptyClassScheduleMessage}
                      onLocateClass={(cls) =>
                        handleLocateItem(
                          cls.lng,
                          cls.lat,
                          `${cls.course} - ${cls.building}`,
                          cls.building
                        )
                      }
                      onRemoveClass={handleRemoveClass}
                    />
                  </>
                )}
              </div>

              {selectedSchoolData.academicBuildings.length > 0 && (
              <div className="space-y-3">
                {selectedSchoolData.academicBuildings.map((b) => (
                  <div
                    key={b.id}
                    className="bg-white rounded-xl p-4 shadow-sm border border-gray-200"
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="font-bold text-gray-900 text-base">
                          {b.name}{" "}
                          <span className="text-xs font-extrabold text-blue-700 bg-blue-50 px-2 py-0.5 rounded ml-1">
                            {b.code}
                          </span>
                        </h3>
                        <p className="text-xs font-semibold text-emu-green mt-0.5">
                          {b.departments}
                        </p>
                      </div>
                      <button
                        onClick={() => handleLocateItem(b.lng, b.lat, b.name, b.name)}
                        className="px-3 py-1.5 bg-gray-100 hover:bg-gray-200 text-emu-green text-xs font-bold rounded-lg flex items-center space-x-1"
                      >
                        <MapPin className="w-3.5 h-3.5" />
                        <span>Locate</span>
                      </button>
                    </div>
                    <p className="text-xs text-gray-600 mt-2">{b.desc}</p>
                    <p className="text-[11px] text-gray-400 mt-1">{b.rooms}</p>
                  </div>
                ))}
              </div>
              )}
            </div>
            );
          })()}

          {activeTab === "Attractions" && (() => {
            const attractionRegions = selectedSchoolData.attractions.regions;
            const attractionsByRegion = selectedSchoolData.attractions.byRegion;
            const activeRegionMeta =
              attractionRegions.find((region) => region.id === attractionRegion) ||
              attractionRegions[0];
            const activeAttractions = attractionsByRegion[attractionRegion] || [];

            return (
              <div className="space-y-4 pb-20">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-2">
                  <div className="flex items-center space-x-2">
                    <Landmark className="w-6 h-6 text-emu-green shrink-0" />
                    <h2 className="text-xl sm:text-2xl font-extrabold text-emu-dark">
                      {activeRegionMeta?.heading ||
                        `${selectedSchool.shortName} ATTRACTIONS & LANDMARKS`}
                    </h2>
                  </div>

                  <div
                    className="inline-flex bg-gray-200/80 p-1 rounded-xl self-start sm:self-auto"
                    role="tablist"
                    aria-label="Attraction Region Switcher"
                  >
                    {attractionRegions.map((region) => {
                      const isActive = attractionRegion === region.id;
                      const count = (attractionsByRegion[region.id] || []).length;
                      return (
                        <button
                          key={region.id}
                          type="button"
                          role="tab"
                          aria-selected={isActive}
                          onClick={() => handleAttractionRegionChange(region.id)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                            isActive
                              ? "bg-emu-green text-white shadow-sm"
                              : "text-gray-700 hover:text-emu-dark hover:bg-white/60"
                          }`}
                        >
                          {region.label} ({count})
                        </button>
                      );
                    })}
                  </div>
                </div>

                {activeAttractions.some((attr) => attr.sourceUrl) && (
                  <div
                    className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs"
                    aria-label="Official attraction sources"
                  >
                    <span className="font-semibold text-gray-600">
                      Official sources:
                    </span>
                    {activeAttractions
                      .filter((attr) => attr.sourceUrl)
                      .map((attr) => (
                        <a
                          key={attr.id}
                          href={attr.sourceUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-semibold text-emu-green hover:underline"
                        >
                          {attr.name}
                        </a>
                      ))}
                  </div>
                )}

                {activeAttractions.map((attr) => {
                  const isSelected = selectedAttractionId === attr.id;
                  return (
                    <div
                      key={attr.id}
                      role="button"
                      tabIndex={0}
                      onClick={() => handleLocateAttraction(attr)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          handleLocateAttraction(attr);
                        }
                      }}
                      className={`bg-white rounded-xl p-4 shadow-sm border transition-all cursor-pointer hover:shadow-md ${
                        isSelected
                          ? "ring-2 ring-emu-green border-emu-green bg-emu-light/25"
                          : "border-gray-200 hover:border-green-300"
                      }`}
                    >
                      <div className="flex justify-between items-start gap-2 mb-1">
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="font-bold text-gray-900 text-base">
                              {attr.name}
                            </h3>
                          </div>
                          <p className="text-xs text-purple-700 font-semibold">
                            {attr.established}
                          </p>
                          <p className="text-[11px] text-gray-500 mt-0.5 flex items-center">
                            <MapPin className="w-3 h-3 mr-1 text-emu-green shrink-0" />
                            <span>{attr.address}</span>
                          </p>
                        </div>
                        <span className="shrink-0 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-purple-100 text-purple-800">
                          {attr.category}
                        </span>
                      </div>
                      <p className="text-xs text-gray-700 my-2 leading-relaxed">
                        {attr.desc}
                      </p>
                      <div className="flex justify-end pt-2 border-t border-gray-100">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleLocateAttraction(attr);
                          }}
                          className="px-3 py-1.5 bg-emu-green hover:bg-emu-dark text-white text-xs font-bold rounded-lg flex items-center space-x-1"
                        >
                          <MapPin className="w-3.5 h-3.5" />
                          <span>Locate on Map</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            );
          })()}

          {activeTab === "POIs" && (
            <div className="space-y-4 pb-20">
              <div className="flex items-center space-x-2 mb-2">
                <Compass className="w-6 h-6 text-emu-green" />
                <h2 className="text-2xl font-extrabold text-emu-dark">
                  POINTS OF INTEREST & SERVICES
                </h2>
              </div>

              {campusPointsOfInterest.length === 0 ? (
                <p className="text-sm text-gray-500">
                  No points of interest are configured for {selectedCampus.name} yet.
                </p>
              ) : campusPointsOfInterest.map((poi) => (
                <div
                  key={poi.id}
                  className="bg-white rounded-xl p-4 shadow-sm border border-gray-200"
                >
                  <div className="flex justify-between items-start mb-1">
                    <div>
                      <h3 className="font-bold text-gray-900 text-base">{poi.name}</h3>
                      <p className="text-xs text-gray-500">
                        {poi.hours} • {poi.contact}
                      </p>
                    </div>
                    <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-red-100 text-red-800">
                      {poi.type}
                    </span>
                  </div>
                  <p className="text-xs text-gray-700 my-2 leading-relaxed">{poi.desc}</p>
                  {poi.sourceUrl && (
                    <a
                      href={poi.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs font-semibold text-emu-green hover:underline"
                    >
                      Official details
                    </a>
                  )}
                  <div className="flex justify-end pt-2 border-t border-gray-100">
                    <button
                      onClick={() =>
                        handleLocateItem(poi.lng, poi.lat, poi.name, poi.name)
                      }
                      className="px-3 py-1.5 bg-emu-green hover:bg-emu-dark text-white text-xs font-bold rounded-lg flex items-center space-x-1"
                    >
                      <MapPin className="w-3.5 h-3.5" />
                      <span>Locate</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === "Chats" && (
            <div className="flex flex-col h-full pb-20">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center space-x-2">
                  <MessageSquare className="w-6 h-6 text-emu-green" />
                  <h2 className="text-2xl font-extrabold text-emu-dark">
                    {selectedSchool.shortName} CAMPUS CHATS
                  </h2>
                </div>
                <div className="flex space-x-1">
                  {["#General", "#FreeFood", "#StudyGroup", "#GameDay"].map((ch) => (
                    <button
                      key={ch}
                      onClick={() => setChatChannel(ch)}
                      className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                        chatChannel === ch
                          ? "bg-emu-green text-white"
                          : "bg-gray-200 text-gray-700 hover:bg-gray-300"
                      }`}
                    >
                      {ch}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex-1 bg-white rounded-xl border border-gray-200 p-4 overflow-y-auto emu-scrollbar space-y-3 mb-3">
                {filteredChats.length === 0 ? (
                  <p className="text-xs text-gray-400 text-center py-8">
                    No {selectedSchool.shortName} messages in {chatChannel} yet. Start the conversation (+5 XP)!
                  </p>
                ) : (
                  filteredChats.map((msg) => (
                    <div
                      key={msg.id}
                      className="bg-gray-50 rounded-lg p-3 border border-gray-100"
                    >
                      <div className="flex justify-between items-center mb-1">
                        <span className="text-xs font-bold text-emu-dark">
                          {msg.sender}{" "}
                          <span className="text-[10px] font-semibold text-emu-green bg-emu-light px-1.5 py-0.5 rounded">
                            LVL {msg.level || 1}
                          </span>
                        </span>
                        <span className="text-[10px] text-gray-400">
                          {msg.createdAt
                            ? new Date(msg.createdAt).toLocaleTimeString([], {
                                hour: "2-digit",
                                minute: "2-digit",
                              })
                            : ""}
                        </span>
                      </div>
                      <p className="text-xs text-gray-800">{msg.text}</p>
                    </div>
                  ))
                )}
                <div ref={chatEndRef} />
              </div>

              <form onSubmit={handleSendChat} className="flex space-x-2">
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  placeholder={`Message ${chatChannel} as ${studentProfile.displayName}...`}
                  className="flex-1 px-3 py-2 bg-white border border-gray-300 rounded-lg text-xs focus:ring-2 focus:ring-emu-green outline-none"
                />
                <button
                  type="submit"
                  className="px-4 py-2 bg-emu-green hover:bg-emu-dark text-white rounded-lg text-xs font-bold flex items-center space-x-1"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Send</span>
                </button>
              </form>
            </div>
          )}

          {activeTab === "REQUESTS" && (
            <div className="space-y-4 pb-20">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center space-x-2">
                  <Bell className="w-6 h-6 text-yellow-500" />
                  <h2 className="text-2xl font-extrabold text-emu-dark">
                    {selectedSchool.shortName} EVENT APPROVAL QUEUE
                  </h2>
                </div>
                <span className="text-xs bg-yellow-100 text-yellow-900 font-bold px-2.5 py-1 rounded-full">
                  {requests.length} Pending
                </span>
              </div>

              {requests.length === 0 ? (
                <div className="bg-white rounded-xl p-8 text-center border border-gray-200">
                  <p className="text-sm font-bold text-gray-700">
                    All {selectedSchool.shortName} event requests have been reviewed!
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    Use "+ Create Event" in the Events tab to submit a new campus event.
                  </p>
                </div>
              ) : (
                requests.map((req) => (
                  <div
                    key={req.id}
                    className="bg-white rounded-xl p-4 shadow-sm border border-yellow-300 flex flex-col sm:flex-row gap-4"
                  >
                    <img
                      src={req.image}
                      alt={req.title}
                      className="w-full sm:w-32 h-28 object-cover rounded-lg"
                    />
                    <div className="flex-1 flex flex-col justify-between">
                      <div>
                        <div className="flex justify-between items-start">
                          <h3 className="font-bold text-gray-900 text-base">
                            {req.title}
                          </h3>
                          <span className="text-[10px] font-extrabold bg-yellow-100 text-yellow-800 px-2 py-0.5 rounded uppercase">
                            {req.badge}
                          </span>
                        </div>
                        <p className="text-xs text-emu-green font-semibold mt-0.5">
                          {new Date(req.time).toLocaleString()} • {req.location}
                        </p>
                        <p className="text-[11px] text-gray-400 mt-0.5">
                          Submitted by: {req.submittedBy || `${selectedSchool.shortName} Student`}
                        </p>
                        <p className="text-xs text-gray-700 mt-2">{req.desc}</p>
                      </div>

                      <div className="flex justify-end space-x-2 mt-3 pt-2 border-t border-gray-100">
                        <button
                          onClick={() =>
                            handleLocateItem(req.lng, req.lat, req.title, req.location)
                          }
                          className="px-3 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-bold rounded-lg"
                        >
                          Locate
                        </button>
                        <button
                          onClick={() => handleDeclineRequest(req)}
                          className="px-3 py-1.5 bg-red-100 hover:bg-red-200 text-red-700 text-xs font-bold rounded-lg flex items-center space-x-1"
                        >
                          <X className="w-3.5 h-3.5" />
                          <span>Decline</span>
                        </button>
                        <button
                          onClick={() => handleApproveRequest(req)}
                          className="px-4 py-1.5 bg-emu-green hover:bg-emu-dark text-white text-xs font-bold rounded-lg flex items-center space-x-1 shadow"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>Approve (+30 XP)</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>

        {/* Right Pane: ArcGIS MapView, Pulsing Locate Beacon & Active Region Pill */}
        <div className="w-full md:w-1/2 relative h-80 md:h-auto overflow-hidden">
          <div id="emuMapView" ref={mapContainerRef} />
          {blinkMarkerPos && blinkMarkerPos.visible && (
            <div
              key={blinkMarkerPos.triggerKey}
              className="map-beacon-wrapper"
              style={{ left: `${blinkMarkerPos.x}px`, top: `${blinkMarkerPos.y}px` }}
              aria-hidden="true"
            >
              <span className="map-beacon-ring" />
              <span className="map-beacon-ring map-beacon-ring-delayed" />
              <span className="map-beacon-dot" />
              <span className="map-beacon-label">{blinkMarkerPos.label}</span>
            </div>
          )}
          <div className="absolute top-3 right-3 bg-white/95 backdrop-blur-sm px-3 py-1.5 rounded-lg shadow border border-gray-200 text-[11px] font-bold text-emu-dark flex items-center space-x-1.5">
            <Navigation className="w-3.5 h-3.5 text-emu-green" />
            <span>
              {activeTab === "Attractions"
                ? `${attractionRegion} Attractions`
                : selectedCampus.name}
            </span>
          </div>
        </div>
      </div>

      {/* Floating Swoop Campus Guide Widget (bottom-left) */}
      <div className="fixed bottom-4 left-4 z-40 flex items-end space-x-3 pointer-events-none">
        <button
          onClick={handleBuddyClick}
          className="buddy-avatar-float w-14 h-14 bg-emu-green border-4 border-yellow-400 rounded-full flex items-center justify-center shadow-2xl cursor-pointer pointer-events-auto hover:scale-110 transition-transform text-white font-black text-lg"
          title="Click Swoop Buddy for Campus Tips!"
        >
          EMU
        </button>
        <div className="bg-white p-3 rounded-2xl shadow-xl border border-gray-200 max-w-xs text-xs text-gray-800 pointer-events-auto relative mb-1">
          <div className="flex justify-between items-center mb-1">
            <span className="font-extrabold text-[10px] uppercase tracking-wider text-emu-green">
              Swoop Campus Guide
            </span>
            <button
              onClick={toggleVoice}
              className="text-gray-400 hover:text-emu-green"
              title={voiceEnabled ? "Mute Voice" : "Unmute Voice"}
            >
              {voiceEnabled ? (
                <Volume2 className="w-3.5 h-3.5" />
              ) : (
                <VolumeX className="w-3.5 h-3.5" />
              )}
            </button>
          </div>
          <p>{buddyText}</p>
        </div>
      </div>

      {/* Modal: Selected Event Details */}
      {selectedEventModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-lg w-full overflow-hidden border-t-8 border-emu-green">
            <img
              className="w-full h-48 object-cover"
              src={selectedEventModal.image}
              alt={selectedEventModal.title}
            />
            <div className="p-6">
              <div className="flex justify-between items-start mb-2">
                <h3 className="text-2xl font-bold text-gray-900">
                  {selectedEventModal.title}
                </h3>
                <span className="px-2.5 py-1 bg-yellow-100 text-yellow-800 rounded font-bold text-xs">
                  {selectedEventModal.badge}
                </span>
              </div>
              <p className="text-xs font-semibold text-emu-green mb-1">
                {new Date(selectedEventModal.time).toLocaleString()}
              </p>
              <p className="text-xs text-gray-500 mb-3">
                {selectedEventModal.location} • {selectedEventModal.attendingCount}{" "}
                students attending
              </p>
              {studentProfile.claimedXpEventIds.includes(selectedEventProfileKey) && (
                <p className="text-xs font-bold text-emu-green bg-emu-light px-2.5 py-1 rounded mb-3 inline-flex items-center space-x-1">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>+25 XP already claimed for this event</span>
                </p>
              )}
              <p className="text-gray-700 text-sm leading-relaxed mb-6">
                {selectedEventModal.desc}
              </p>
              <div className="flex justify-end space-x-3">
                <button
                  onClick={() => setSelectedEventModal(null)}
                  className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg text-sm font-semibold hover:bg-gray-300"
                >
                  Close
                </button>
                <button
                  onClick={() => handleToggleAttending(selectedEventModal)}
                  className="px-5 py-2 bg-emu-green text-white rounded-lg text-sm font-bold hover:bg-emu-dark shadow"
                >
                  {studentProfile.attendingEventIds.includes(selectedEventProfileKey)
                    ? "You're attending!"
                    : "Attend?"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Create New Campus Event Request */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-lg w-full p-6 border-t-8 border-emu-green max-h-[90vh] overflow-y-auto">
            <h3 className="text-xl font-bold text-emu-dark mb-4">
              Create Campus Event
            </h3>
            <form onSubmit={handleCreateEventSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  Event Name
                </label>
                <input
                  type="text"
                  required
                  value={newEventForm.title}
                  onChange={(e) =>
                    setNewEventForm({ ...newEventForm, title: e.target.value })
                  }
                  placeholder="e.g., EMU Hackathon Kickoff"
                  className="w-full px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-emu-green outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    Date & Time
                  </label>
                  <input
                    type="datetime-local"
                    required
                    value={newEventForm.time}
                    onChange={(e) =>
                      setNewEventForm({ ...newEventForm, time: e.target.value })
                    }
                    className="w-full px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-emu-green outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    Badge
                  </label>
                  <select
                    value={newEventForm.badge}
                    onChange={(e) =>
                      setNewEventForm({ ...newEventForm, badge: e.target.value })
                    }
                    className="w-full px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-emu-green outline-none"
                  >
                    <option value="Academic">Academic</option>
                    <option value="Social">Social</option>
                    <option value="Sports">Sports</option>
                    <option value="Free Food">Free Food</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  Location
                </label>
                <input
                  type="text"
                  required
                  value={newEventForm.location}
                  onChange={(e) =>
                    setNewEventForm({ ...newEventForm, location: e.target.value })
                  }
                  placeholder="e.g., campus building or address"
                  className="w-full px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-emu-green outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    Longitude
                  </label>
                  <input
                    type="number"
                    step="any"
                    required
                    value={newEventForm.lng}
                    onChange={(e) =>
                      setNewEventForm({ ...newEventForm, lng: e.target.value })
                    }
                    className="w-full px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-emu-green outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    Latitude
                  </label>
                  <input
                    type="number"
                    step="any"
                    required
                    value={newEventForm.lat}
                    onChange={(e) =>
                      setNewEventForm({ ...newEventForm, lat: e.target.value })
                    }
                    className="w-full px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-emu-green outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  Image URL
                </label>
                <input
                  type="url"
                  required
                  value={newEventForm.image}
                  onChange={(e) =>
                    setNewEventForm({ ...newEventForm, image: e.target.value })
                  }
                  className="w-full px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-emu-green outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  Description
                </label>
                <textarea
                  rows="3"
                  required
                  value={newEventForm.desc}
                  onChange={(e) =>
                    setNewEventForm({ ...newEventForm, desc: e.target.value })
                  }
                  placeholder="Tell fellow Eagles what to expect..."
                  className="w-full px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-emu-green outline-none"
                />
              </div>

              <div className="flex justify-end space-x-3 pt-3">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg text-sm font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-emu-green text-white rounded-lg text-sm font-bold hover:bg-emu-dark"
                >
                  Submit Request
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Student Sign In / Sign Up */}
      {showAuthModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-md w-full p-6 border-t-8 border-emu-green">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-extrabold text-emu-dark">
                {authMode === "login"
                  ? "EMU Student Sign In"
                  : "Create EMU Student Account"}
              </h3>
              <button
                onClick={() => setShowAuthModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex bg-gray-100 p-1 rounded-lg mb-4 text-xs font-bold">
              <button
                type="button"
                onClick={() => {
                  setAuthMode("login");
                  setAuthError("");
                }}
                className={`flex-1 py-1.5 rounded-md ${
                  authMode === "login" ? "bg-white text-emu-dark shadow" : "text-gray-500"
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthMode("signup");
                  setAuthError("");
                }}
                className={`flex-1 py-1.5 rounded-md ${
                  authMode === "signup" ? "bg-white text-emu-dark shadow" : "text-gray-500"
                }`}
              >
                Create Account
              </button>
            </div>

            {authError && (
              <div className="mb-3 p-2.5 bg-red-50 border border-red-200 rounded-lg text-xs text-red-700 flex items-center space-x-1.5">
                <ShieldAlert className="w-4 h-4 shrink-0" />
                <span>{authError}</span>
              </div>
            )}

            <form onSubmit={handleAuthSubmit} className="space-y-3">
              {authMode === "signup" && (
                <>
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">
                      Student Name
                    </label>
                    <input
                      type="text"
                      required
                      value={authForm.name}
                      onChange={(e) =>
                        setAuthForm({ ...authForm, name: e.target.value })
                      }
                      placeholder="e.g., Swoop Eagle"
                      className="w-full px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-emu-green outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">
                      Major / Program
                    </label>
                    <input
                      type="text"
                      value={authForm.major}
                      onChange={(e) =>
                        setAuthForm({ ...authForm, major: e.target.value })
                      }
                      placeholder="e.g., Computer Science"
                      className="w-full px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-emu-green outline-none"
                    />
                  </div>
                </>
              )}

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={authForm.email}
                  onChange={(e) =>
                    setAuthForm({ ...authForm, email: e.target.value })
                  }
                  placeholder="student@emich.edu"
                  className="w-full px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-emu-green outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  Password (min 6 characters)
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={authForm.password}
                  onChange={(e) =>
                    setAuthForm({ ...authForm, password: e.target.value })
                  }
                  placeholder="••••••••"
                  className="w-full px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-emu-green outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={authSubmitting}
                className="w-full py-2.5 bg-emu-green hover:bg-emu-dark text-white rounded-lg text-sm font-bold shadow mt-2 disabled:opacity-60"
              >
                {authSubmitting
                  ? "Connecting to Firebase..."
                  : authMode === "login"
                  ? "Sign In"
                  : "Create Student Account"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Portal Settings & Firebase Connection Status */}
      {showSettingsModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-md w-full p-6 border-t-8 border-emu-green">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-extrabold text-emu-dark">
                Student Portal Settings
              </h3>
              <button
                onClick={() => setShowSettingsModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="p-3 bg-emu-light rounded-lg">
                <p className="font-bold text-emu-dark">
                  Connected Firebase Project: {firebaseConfig.projectId}
                </p>
                <p className="text-gray-600 mt-0.5">
                  Account Status:{" "}
                  {isSignedInStudent
                    ? `Signed in (${user.email})`
                    : "Guest Session (Sign up to sync across devices)"}
                </p>
              </div>

              <div className="flex items-center justify-between py-2 border-b">
                <span className="font-bold text-gray-700">
                  Swoop Buddy Voice Synthesis
                </span>
                <button
                  onClick={toggleVoice}
                  className={`px-3 py-1 rounded-full font-bold ${
                    voiceEnabled
                      ? "bg-emu-green text-white"
                      : "bg-gray-200 text-gray-600"
                  }`}
                >
                  {voiceEnabled ? "Enabled" : "Muted"}
                </button>
              </div>

              <div className="flex justify-end pt-3">
                <button
                  onClick={() => setShowSettingsModal(false)}
                  className="px-4 py-2 bg-emu-green text-white rounded-lg font-bold"
                >
                  Done
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
````
---

## `my-react-app/frontend_map/src/components/ClassScheduleTimeline.jsx` (758 lines)

````jsx
/**
 * ClassScheduleTimeline Component
 * Displays a student's saved courses for a selected term in either a 7-day
 * hourly grid ("Timeline" mode) or a compact vertical list ("List" mode).
 *
 * Key responsibilities:
 * - Parse structured Banner SSB meeting arrays as well as legacy free-text times.
 * - Resolve overlapping class blocks into side-by-side columns per day.
 * - Highlight the current day column and render a live "now" time indicator.
 * - Open an inline detail drawer showing room floor diagrams (via BuildingFloorWidget),
 *   map-locate triggers, and removal actions.
 */
import React, { useMemo, useState } from "react";
import { Calendar, Clock, List, MapPin, Trash2, X } from "lucide-react";
import BuildingFloorWidget from "./BuildingFloorWidget";

/** Ordered Mon–Sun column definitions matching Banner SSB single-letter day codes. */
export const DAYS = [
  { code: "M", short: "Mon" },
  { code: "T", short: "Tue" },
  { code: "W", short: "Wed" },
  { code: "R", short: "Thu" },
  { code: "F", short: "Fri" },
  { code: "S", short: "Sat" },
  { code: "U", short: "Sun" },
];

/** Pixel height of one 60-minute row in the weekly timeline grid. */
const HOUR_HEIGHT = 44;

/** Rotating color palettes applied to on-campus / off-campus course blocks. */
const CAMPUS_THEMES = [
  {
    bg: "bg-emerald-50",
    border: "border-emerald-500",
    text: "text-emerald-950",
    sub: "text-emerald-700",
  },
  {
    bg: "bg-teal-50",
    border: "border-teal-500",
    text: "text-teal-950",
    sub: "text-teal-700",
  },
  {
    bg: "bg-indigo-50",
    border: "border-indigo-500",
    text: "text-indigo-950",
    sub: "text-indigo-700",
  },
  {
    bg: "bg-violet-50",
    border: "border-violet-500",
    text: "text-violet-950",
    sub: "text-violet-700",
  },
  {
    bg: "bg-amber-50",
    border: "border-amber-500",
    text: "text-amber-950",
    sub: "text-amber-700",
  },
  {
    bg: "bg-rose-50",
    border: "border-rose-500",
    text: "text-rose-950",
    sub: "text-rose-700",
  },
];

/** Distinct sky-blue palette for online/virtual class blocks. */
const ONLINE_THEME = {
  bg: "bg-sky-50",
  border: "border-sky-500",
  text: "text-sky-950",
  sub: "text-sky-700",
};

/**
 * Converts a 12-hour or 24-hour clock string (e.g., "11:00 AM", "14:30")
 * into minutes since midnight, or `null` if the string is invalid.
 */
export function parseTimeToMinutes(str) {
  if (!str || typeof str !== "string") return null;
  const match = str.trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)?$/i);
  if (!match) return null;
  let hours = Number(match[1]);
  const minutes = Number(match[2]);
  const meridiem = match[3] ? match[3].toUpperCase() : null;
  if (Number.isNaN(hours) || Number.isNaN(minutes) || minutes < 0 || minutes > 59) {
    return null;
  }
  if (meridiem) {
    if (hours < 1 || hours > 12) return null;
    hours = (hours % 12) + (meridiem === "PM" ? 12 : 0);
  } else if (hours < 0 || hours > 23) {
    return null;
  }
  return hours * 60 + minutes;
}

/**
 * Parses manually entered or legacy free-text schedule strings
 * (e.g., "MW 10:00 AM - 11:50 AM", "TR 11:00 AM") into `{ days, startMin, endMin }`.
 * Defaults missing end times to 60 minutes after `startMin`.
 */
export function parseLegacyTimeString(timeStr) {
  if (!timeStr || typeof timeStr !== "string") return null;
  const cleaned = timeStr
    .replace(/\((Online|Asynchronous|TBA)\)/gi, "")
    .trim();

  const timeMatches = cleaned.match(/\d{1,2}:\d{2}\s*(?:AM|PM)?/gi) || [];
  if (timeMatches.length === 0) return null;

  const startMin = parseTimeToMinutes(timeMatches[0]);
  if (startMin === null) return null;

  let endMin =
    timeMatches.length >= 2 ? parseTimeToMinutes(timeMatches[1]) : startMin + 60;
  if (endMin === null || endMin <= startMin) {
    endMin = Math.min(1440, startMin + 60);
  }

  const firstTimeIdx = cleaned.search(/\d{1,2}:\d{2}/);
  const dayPrefix = (firstTimeIdx > 0 ? cleaned.slice(0, firstTimeIdx) : "")
    .replace(/\bMon(day)?\b/gi, "M")
    .replace(/\bTue(sday)?\b|\bTu\b/gi, "T")
    .replace(/\bWed(nesday)?\b/gi, "W")
    .replace(/\bThu(rsday)?\b|\bTh\b/gi, "R")
    .replace(/\bFri(day)?\b/gi, "F")
    .replace(/\bSat(urday)?\b/gi, "S")
    .replace(/\bSun(day)?\b/gi, "U")
    .toUpperCase();

  const validCodes = new Set(DAYS.map((d) => d.code));
  const days = Array.from(
    new Set(dayPrefix.split("").filter((ch) => validCodes.has(ch)))
  ).join("");

  if (!days) return null;
  return { days, startMin, endMin };
}

/**
 * Assigns non-overlapping horizontal column indices (`colIndex`, `colCount`)
 * to a single day's time blocks using connected-component overlap clustering
 * and greedy interval packing.
 */
export function computeDayLayout(blocks) {
  if (!blocks || blocks.length === 0) return [];
  const sorted = [...blocks].sort(
    (a, b) => a.startMin - b.startMin || b.endMin - a.endMin
  );

  // Group transitively overlapping blocks into independent clusters so non-overlapping
  // times elsewhere in the day retain full column width.
  const clusters = [];
  let currentCluster = [];
  let clusterEnd = -1;

  for (const blk of sorted) {
    if (currentCluster.length === 0 || blk.startMin < clusterEnd) {
      currentCluster.push(blk);
      clusterEnd = Math.max(clusterEnd, blk.endMin);
    } else {
      clusters.push(currentCluster);
      currentCluster = [blk];
      clusterEnd = blk.endMin;
    }
  }
  if (currentCluster.length > 0) {
    clusters.push(currentCluster);
  }

  const positioned = [];
  for (const cluster of clusters) {
    const colEnds = [];
    const assigned = [];
    for (const blk of cluster) {
      let colIndex = colEnds.findIndex((end) => end <= blk.startMin);
      if (colIndex === -1) {
        colIndex = colEnds.length;
        colEnds.push(blk.endMin);
      } else {
        colEnds[colIndex] = blk.endMin;
      }
      assigned.push({ ...blk, colIndex });
    }
    const colCount = Math.max(1, colEnds.length);
    for (const item of assigned) {
      positioned.push({ ...item, colCount });
    }
  }

  return positioned;
}

/**
 * Expands `savedClasses` into positioned per-day blocks, separates asynchronous/TBA
 * courses into `unscheduled`, and computes the visible `[startHour, endHour)` range.
 */
export function buildTimelineSchedule(savedClasses = []) {
  const blocksByDay = Object.fromEntries(DAYS.map((d) => [d.code, []]));
  const unscheduled = [];
  let earliestMin = Infinity;
  let latestMin = -Infinity;

  savedClasses.forEach((cls, idx) => {
    const isOnlineCls = cls.isOnline || cls.locationType === "online";
    const theme = isOnlineCls
      ? ONLINE_THEME
      : CAMPUS_THEMES[idx % CAMPUS_THEMES.length];

    let placedCount = 0;

    if (Array.isArray(cls.meetings) && cls.meetings.length > 0) {
      cls.meetings.forEach((mt, mIdx) => {
        const startMin = parseTimeToMinutes(mt.startTime);
        const endMin = parseTimeToMinutes(mt.endTime);
        if (!mt.days || startMin === null || endMin === null || endMin <= startMin) {
          return;
        }

        for (const dayChar of mt.days) {
          if (!blocksByDay[dayChar]) continue;
          blocksByDay[dayChar].push({
            key: `${cls.id}-${mIdx}-${dayChar}`,
            classId: cls.id,
            cls,
            course: cls.course,
            building: mt.canonicalBuilding || cls.building,
            room: mt.room || cls.room || null,
            isOnline: Boolean(mt.isOnline || isOnlineCls),
            startMin,
            endMin,
            theme,
          });
          placedCount += 1;
        }

        if (startMin < earliestMin) earliestMin = startMin;
        if (endMin > latestMin) latestMin = endMin;
      });
    } else {
      const parsed = parseLegacyTimeString(cls.time);
      if (parsed) {
        for (const dayChar of parsed.days) {
          if (!blocksByDay[dayChar]) continue;
          blocksByDay[dayChar].push({
            key: `${cls.id}-legacy-${dayChar}`,
            classId: cls.id,
            cls,
            course: cls.course,
            building: cls.building,
            room: cls.room || null,
            isOnline: Boolean(isOnlineCls),
            startMin: parsed.startMin,
            endMin: parsed.endMin,
            theme,
          });
          placedCount += 1;
        }
        if (parsed.startMin < earliestMin) earliestMin = parsed.startMin;
        if (parsed.endMin > latestMin) latestMin = parsed.endMin;
      }
    }

    if (placedCount === 0) {
      unscheduled.push(cls);
    }
  });

  const startHour =
    earliestMin === Infinity
      ? 7
      : Math.max(0, Math.min(7, Math.floor(earliestMin / 60)));
  const endHour =
    latestMin === -Infinity
      ? 22
      : Math.min(24, Math.max(22, Math.ceil(latestMin / 60)));

  for (const day of DAYS) {
    blocksByDay[day.code] = computeDayLayout(blocksByDay[day.code]);
  }

  return { blocksByDay, unscheduled, startHour, endHour };
}

/** Formats a 24-hour integer (0..24) as a short 12-hour axis label. */
function formatHourLabel(hour24) {
  if (hour24 === 0 || hour24 === 24) return "12 AM";
  if (hour24 === 12) return "12 PM";
  return hour24 > 12 ? `${hour24 - 12} PM` : `${hour24} AM`;
}

/** Returns a status pill badge for Online, TBA, or unmapped Off-Campus classes. */
function getLocationBadge(cls) {
  if (cls.isOnline || cls.locationType === "online") {
    return (
      <span className="px-1.5 py-0.5 rounded bg-blue-100 text-blue-800 text-[10px] font-bold">
        Online
      </span>
    );
  }
  if (cls.isTba || cls.locationType === "tba") {
    return (
      <span className="px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 text-[10px] font-bold">
        TBA
      </span>
    );
  }
  if (cls.locationType === "off-campus" && typeof cls.lng !== "number") {
    return (
      <span className="px-1.5 py-0.5 rounded bg-gray-100 text-gray-700 text-[10px] font-bold">
        Off-Campus
      </span>
    );
  }
  return null;
}

/**
 * Interactive weekly class schedule component with Timeline/List view toggle,
 * selected-course detail card, BuildingFloorWidget integration, and map locate action.
 *
 * @param {object} props
 * @param {Array} props.savedClasses - Courses saved for the active school and term.
 * @param {string} props.termLabel - Human-readable semester label (e.g., "Fall 2026").
 * @param {Function|null} props.parseRoomFloor - School-specific floor parser.
 * @param {Function} props.onLocateClass - Callback to center/pin the campus map on a class.
 * @param {Function} props.onRemoveClass - Callback to remove a course by ID.
 */
export default function ClassScheduleTimeline({
  savedClasses,
  termLabel,
  parseRoomFloor,
  onLocateClass,
  onRemoveClass,
  emptyStateMessage = "Search above to add classes.",
}) {
  const [viewMode, setViewMode] = useState("timeline");
  const [selectedClassId, setSelectedClassId] = useState(null);
  const [selectedBlockKey, setSelectedBlockKey] = useState(null);

  const { blocksByDay, unscheduled, startHour, endHour } = useMemo(
    () => buildTimelineSchedule(savedClasses),
    [savedClasses]
  );

  const selectedClass = useMemo(
    () => savedClasses.find((c) => c.id === selectedClassId) || null,
    [savedClasses, selectedClassId]
  );

  const selectedBlock = useMemo(() => {
    if (!selectedBlockKey) return null;
    for (const day of DAYS) {
      const match = (blocksByDay[day.code] || []).find(
        (b) => b.key === selectedBlockKey
      );
      if (match) return match;
    }
    return null;
  }, [blocksByDay, selectedBlockKey]);

  const hours = useMemo(() => {
    const arr = [];
    for (let h = startHour; h < endHour; h += 1) {
      arr.push(h);
    }
    return arr;
  }, [startHour, endHour]);

  // Compute current day and vertical offset for the red "now" indicator line.
  const now = new Date();
  const jsDayToCode = ["U", "M", "T", "W", "R", "F", "S"];
  const todayCode = jsDayToCode[now.getDay()];
  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  const showNowLine =
    nowMinutes >= startHour * 60 && nowMinutes <= endHour * 60;
  const nowTopPx = ((nowMinutes - startHour * 60) / 60) * HOUR_HEIGHT;

  const totalHeight = (endHour - startHour) * HOUR_HEIGHT;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex flex-wrap items-center gap-3 text-[11px] text-gray-600">
          <span className="font-semibold text-emu-dark">
            {termLabel ? `${termLabel} • ` : ""}
            {savedClasses.length} {savedClasses.length === 1 ? "class" : "classes"}
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500 inline-block" />
            Campus
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-sm bg-sky-500 inline-block" />
            Online
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-sm bg-amber-400 inline-block" />
            TBA
          </span>
        </div>

        <div className="inline-flex rounded-lg border border-gray-200 bg-gray-100 p-0.5">
          <button
            type="button"
            onClick={() => setViewMode("timeline")}
            className={`px-2 py-1 rounded-md text-[11px] font-bold flex items-center gap-1 transition-colors ${
              viewMode === "timeline"
                ? "bg-white text-emu-dark shadow-sm"
                : "text-gray-600 hover:text-emu-dark"
            }`}
          >
            <Calendar className="w-3 h-3" />
            <span>Timeline</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode("list")}
            className={`px-2 py-1 rounded-md text-[11px] font-bold flex items-center gap-1 transition-colors ${
              viewMode === "list"
                ? "bg-white text-emu-dark shadow-sm"
                : "text-gray-600 hover:text-emu-dark"
            }`}
          >
            <List className="w-3 h-3" />
            <span>List</span>
          </button>
        </div>
      </div>

      {savedClasses.length === 0 ? (
        <div className="border border-dashed border-gray-300 rounded-lg bg-gray-50/70 p-6 text-center text-xs text-gray-500">
          No classes saved for <span className="font-bold text-emu-dark">{termLabel || "this semester"}</span> yet. {emptyStateMessage}
        </div>
      ) : viewMode === "timeline" ? (
        <>
          {/* `isolate` creates a stacking context so the sticky header (z-20) stays above scrolled blocks (z-0 grid). */}
          <div className="isolate overflow-x-auto emu-scrollbar border border-gray-200 rounded-lg bg-white">
            <div className="min-w-[500px] max-h-[440px] overflow-y-auto emu-scrollbar">
              <div
                className="sticky top-0 z-20 grid bg-gray-50 border-b border-gray-200 text-[11px] font-bold text-gray-700"
                style={{ gridTemplateColumns: "44px repeat(7, minmax(0, 1fr))" }}
              >
                <div className="py-2 px-1 text-center text-[10px] text-gray-400 border-r border-gray-200">
                  Time
                </div>
                {DAYS.map((day) => (
                  <div
                    key={day.code}
                    className={`py-2 text-center border-r last:border-r-0 border-gray-200 ${
                      day.code === todayCode
                        ? "bg-emu-light/70 text-emu-dark"
                        : ""
                    }`}
                  >
                    {day.short}
                  </div>
                ))}
              </div>

              <div
                className="grid relative z-0"
                style={{
                  gridTemplateColumns: "44px repeat(7, minmax(0, 1fr))",
                  height: `${totalHeight}px`,
                }}
              >
                <div className="relative border-r border-gray-200 bg-gray-50/50">
                  {hours.map((h, i) => (
                    <div
                      key={h}
                      className="absolute right-1.5 text-[10px] font-semibold text-gray-400 -translate-y-1/2"
                      style={{ top: `${i === 0 ? 8 : i * HOUR_HEIGHT}px` }}
                    >
                      {formatHourLabel(h)}
                    </div>
                  ))}
                </div>

                {DAYS.map((day) => {
                  const dayBlocks = blocksByDay[day.code] || [];
                  const isToday = day.code === todayCode;
                  return (
                    <div
                      key={day.code}
                      className={`relative border-r last:border-r-0 border-gray-200 ${
                        isToday ? "bg-emu-light/20" : ""
                      }`}
                    >
                      {hours.map((h, i) => (
                        <React.Fragment key={h}>
                          <div
                            className="absolute left-0 right-0 border-t border-gray-100 pointer-events-none"
                            style={{ top: `${i * HOUR_HEIGHT}px` }}
                          />
                          <div
                            className="absolute left-0 right-0 border-t border-dashed border-gray-100/80 pointer-events-none"
                            style={{ top: `${i * HOUR_HEIGHT + HOUR_HEIGHT / 2}px` }}
                          />
                        </React.Fragment>
                      ))}

                      {isToday && showNowLine && (
                        <div
                          className="absolute left-0 right-0 border-t-2 border-red-400 z-20 pointer-events-none"
                          style={{ top: `${nowTopPx}px` }}
                        />
                      )}

                      {dayBlocks.map((blk) => {
                        const topPx =
                          ((blk.startMin - startHour * 60) / 60) * HOUR_HEIGHT;
                        const heightPx = Math.max(
                          22,
                          ((blk.endMin - blk.startMin) / 60) * HOUR_HEIGHT
                        );
                        const widthPct = 100 / blk.colCount;
                        const leftPct = blk.colIndex * widthPct;
                        const isSelected = selectedClassId === blk.classId;

                        return (
                          <button
                            key={blk.key}
                            type="button"
                            onClick={() => {
                              if (
                                selectedClassId === blk.classId &&
                                selectedBlockKey === blk.key
                              ) {
                                setSelectedClassId(null);
                                setSelectedBlockKey(null);
                              } else {
                                setSelectedClassId(blk.classId);
                                setSelectedBlockKey(blk.key);
                              }
                            }}
                            title={`${blk.course} • ${blk.building}${
                              blk.room ? ` ${blk.room}` : ""
                            }`}
                            className={`absolute text-left px-1 py-0.5 rounded border-l-4 overflow-hidden transition-shadow ${
                              blk.theme.bg
                            } ${blk.theme.border} ${blk.theme.text} ${
                              isSelected
                                ? "ring-2 ring-emu-green shadow-md z-30"
                                : "z-10 hover:shadow-sm"
                            }`}
                            style={{
                              top: `${topPx}px`,
                              height: `${heightPx}px`,
                              left: `calc(${leftPct}% + 2px)`,
                              width: `calc(${widthPct}% - 4px)`,
                            }}
                          >
                            <div className="text-[10px] font-extrabold leading-tight truncate">
                              {blk.course}
                            </div>
                            {heightPx >= 34 && (
                              <div
                                className={`text-[9px] leading-tight truncate ${blk.theme.sub}`}
                              >
                                {blk.isOnline
                                  ? "Online"
                                  : `${blk.building}${
                                      blk.room ? ` ${blk.room}` : ""
                                    }`}
                              </div>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {selectedClass && (() => {
            const detailBuilding =
              selectedBlock?.building || selectedClass.building;
            const detailRoom = selectedBlock
              ? selectedBlock.room
              : selectedClass.room;
            const detailIsOnline = selectedBlock
              ? selectedBlock.isOnline
              : selectedClass.isOnline;
            const showFloorWidget =
              Boolean(detailRoom && String(detailRoom).trim()) &&
              !detailIsOnline &&
              !selectedClass.isTba &&
              selectedClass.locationType !== "off-campus";

            return (
              <div className="bg-emu-light/60 border border-green-200 rounded-lg p-3 text-xs flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0 flex-1 space-y-0.5">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="font-extrabold text-emu-dark">
                      {selectedClass.course}
                    </span>
                    {selectedClass.crn && (
                      <span className="text-[10px] text-gray-500">
                        CRN {selectedClass.crn}
                      </span>
                    )}
                    {getLocationBadge(selectedClass)}
                  </div>
                  {selectedClass.title && (
                    <p className="font-semibold text-gray-800 truncate">
                      {selectedClass.title}
                    </p>
                  )}
                  <p className="text-gray-600 flex items-center gap-1">
                    <Clock className="w-3 h-3 text-emu-green shrink-0" />
                    <span>
                      {detailBuilding}
                      {detailRoom ? ` ${detailRoom}` : ""} •{" "}
                      {selectedClass.time}
                    </span>
                  </p>
                </div>

                {showFloorWidget && (
                  <BuildingFloorWidget
                    building={detailBuilding}
                    room={detailRoom}
                    parseRoomFloor={parseRoomFloor}
                  />
                )}

                <div className="flex items-center gap-2 shrink-0">
                  {!selectedClass.isOnline &&
                    !selectedClass.isTba &&
                    !(
                      selectedClass.locationType === "off-campus" &&
                      typeof selectedClass.lng !== "number"
                    ) && (
                      <button
                        type="button"
                        onClick={() => onLocateClass(selectedClass)}
                        className="px-2.5 py-1 bg-emu-green hover:bg-emu-dark text-white rounded-md font-bold flex items-center gap-1"
                      >
                        <MapPin className="w-3 h-3" />
                        <span>Locate on Map</span>
                      </button>
                    )}
                  <button
                    type="button"
                    onClick={() => {
                      onRemoveClass(selectedClass.id);
                      setSelectedClassId(null);
                      setSelectedBlockKey(null);
                    }}
                    className="px-2 py-1 bg-red-50 hover:bg-red-100 text-red-600 rounded-md font-bold flex items-center gap-1"
                  >
                    <Trash2 className="w-3 h-3" />
                    <span>Remove</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedClassId(null);
                      setSelectedBlockKey(null);
                    }}
                    className="p-1 text-gray-400 hover:text-gray-700"
                    title="Close details"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })()}

          {unscheduled.length > 0 && (
            <div className="space-y-1.5 pt-1">
              <p className="text-[11px] font-bold text-gray-500 uppercase tracking-wide">
                Online Async &amp; TBA Classes ({unscheduled.length})
              </p>
              {unscheduled.map((cls) => (
                <div
                  key={cls.id}
                  className="flex items-center justify-between bg-gray-50 border border-gray-200 px-3 py-2 rounded-lg text-xs"
                >
                  <div className="min-w-0">
                    <span className="font-bold text-emu-dark">{cls.course}</span>
                    {cls.title && (
                      <span className="text-gray-700"> — {cls.title}</span>
                    )}
                    <span className="text-gray-500"> ({cls.time})</span>
                  </div>
                  <div className="flex items-center space-x-2 shrink-0">
                    {getLocationBadge(cls)}
                    <button
                      type="button"
                      onClick={() => onRemoveClass(cls.id)}
                      className="text-red-500 hover:text-red-700"
                      title="Remove class"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      ) : (
        <div className="space-y-1.5">
          {savedClasses.map((cls) => {
            const badge = getLocationBadge(cls);
            return (
              <div
                key={cls.id}
                className="flex items-center justify-between bg-emu-light/60 px-3 py-2 rounded-lg text-xs"
              >
                <div className="min-w-0">
                  <span className="font-bold text-emu-dark">{cls.course}</span>
                  {cls.title && (
                    <span className="text-gray-700"> — {cls.title}</span>
                  )}
                  <span className="text-gray-600">
                    {" "}
                    • {cls.building}
                    {cls.room ? ` ${cls.room}` : ""} ({cls.time})
                  </span>
                </div>
                <div className="flex items-center space-x-2 shrink-0">
                  {badge || (
                    <button
                      type="button"
                      onClick={() => onLocateClass(cls)}
                      className="text-emu-green font-bold hover:underline"
                    >
                      Map
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => onRemoveClass(cls.id)}
                    className="text-red-500 hover:text-red-700"
                    title="Remove class"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
````
---

## `my-react-app/frontend_map/src/components/BuildingFloorWidget.jsx` (86 lines)

````jsx
/**
 * BuildingFloorWidget Component
 * Renders a compact vertical stack of floor chips for an academic building,
 * visually highlighting the floor corresponding to the selected class room.
 */
import React from "react";

/**
 * Displays a vertical stack of floor rectangles for a campus building,
 * highlighting the floor matching `room` in #4ade80 against #006633.
 *
 * @param {object} props
 * @param {string} props.building - Canonical or alias building name.
 * @param {string|null} props.room - Room code (e.g., "503", "LL102", "AUD").
 * @param {Function|null} props.parseRoomFloor - School-specific room parser from SCHOOL_DATA.
 */
export default function BuildingFloorWidget({ building, room, parseRoomFloor }) {
  // Schools without floor metadata (e.g., U-M) pass null for parseRoomFloor.
  if (!parseRoomFloor) return null;

  const { floors, activeFloor, floorLabel, status } = parseRoomFloor(
    building,
    room
  );

  // Only show the diagram when a room is supplied for a known building.
  if (
    !room ||
    status === "no-room" ||
    status === "unknown-building" ||
    floors.length === 0
  ) {
    return null;
  }

  const displayRoom = String(room).trim();
  // Reverse floor order so the highest floor appears at the top of the building stack.
  const stackTopToBottom = [...floors].reverse();
  const numericFloors = floors
    .map((f) => Number(f))
    .filter((n) => Number.isInteger(n) && n > 0);
  const topNumericFloor =
    numericFloors.length > 0 ? Math.max(...numericFloors) : null;

  // Build descriptive screen-reader and hover tooltip text.
  const floorSummary =
    status === "matched" && floorLabel
      ? activeFloor !== "LL" && activeFloor !== "G" && topNumericFloor
        ? `${floorLabel} of ${topNumericFloor}`
        : floorLabel
      : null;

  const ariaLabel = floorSummary
    ? `${building} floor diagram: ${floorSummary} highlighted for room ${displayRoom}`
    : `${building} floor diagram for room ${displayRoom}`;

  return (
    <div
      className="inline-flex p-1.5 rounded-lg bg-white/85 border border-green-200/90 shrink-0"
      role="img"
      aria-label={ariaLabel}
      title={ariaLabel}
    >
      <div className="flex flex-col gap-[2px]" aria-hidden="true">
        {stackTopToBottom.map((floorKey) => {
          const isActive = status === "matched" && floorKey === activeFloor;
          return (
            <div
              key={floorKey}
              data-floor={floorKey}
              data-active={isActive ? "true" : "false"}
              aria-current={isActive ? "true" : undefined}
              className={`w-12 h-3.5 rounded-[2px] flex items-center justify-center text-[9px] font-bold leading-none transition-colors ${
                isActive
                  ? "bg-[#4ade80] text-emu-dark ring-1 ring-emu-dark/50 shadow-sm"
                  : "bg-emu-green text-white/85 border border-emu-dark/40"
              }`}
            >
              {floorKey}
            </div>
          );
        })}
      </div>
    </div>
  );
}
````

---

## `my-react-app/frontend_map/src/components/ClassRoutes.jsx` (44 lines)

````jsx
import React, { useMemo, useState } from "react";
import { ArrowLeft, Navigation, Footprints, Car } from "lucide-react";
import { DAYS, buildTimelineSchedule } from "./ClassScheduleTimeline";

import ClassLocationMap from "./ClassLocationMap";

const clock = n => `${Math.floor(n / 60) % 12 || 12}:${String(n % 60).padStart(2, "0")} ${n < 720 ? "AM" : "PM"}`;
const campus = b => !b.isOnline && b.building && !/^(TBA|Online|Unknown|Asynchronous)$/i.test(b.building.trim());
const same = (a,b) => a.building.trim().toLowerCase() === b.building.trim().toLowerCase();
function point(b) {
  const c = b.cls;
  if (String(c.building).toLowerCase() !== b.building.toLowerCase() || c.lat == null || c.lng == null || c.lat === "" || c.lng === "") return null;
  const lat = Number(c.lat), lng = Number(c.lng);
  return Number.isFinite(lat) && Number.isFinite(lng) && Math.abs(lat)<=90 && Math.abs(lng)<=180 && (lat || lng) ? [lat,lng] : null;
}
function estimate(a,b,mode) {
  if (!campus(a) || !campus(b)) return null;
  if (same(a,b)) return { minutes: 0, miles: 0 };
  const p=point(a), q=point(b); if (!p || !q) return null;
  const rad=x=>x*Math.PI/180;
  const h=Math.sin(rad(q[0]-p[0])/2)**2+Math.cos(rad(p[0]))*Math.cos(rad(q[0]))*Math.sin(rad(q[1]-p[1])/2)**2;
  const miles=3958.8*2*Math.asin(Math.sqrt(Math.min(1,h)))*(mode==='walking'?1.25:1.5);
  return { miles, minutes: Math.ceil(miles/(mode==='walking'?3:15)*60) };
}
function maps(a,b,mode) {
  const location=x=>point(x)?.join(',') || `${x.building}, Eastern Michigan University, Ypsilanti, MI`;
  return `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(location(a))}&destination=${encodeURIComponent(location(b))}&travelmode=${mode}`;
}
export default function ClassRoutes({savedClasses,termLabel,onBack}) {
  const {blocksByDay,unscheduled}=useMemo(()=>buildTimelineSchedule(savedClasses),[savedClasses]);
  const [day,setDay]=useState(()=>DAYS.find(d=>blocksByDay[d.code]?.length)?.code || 'M');
  const [mode,setMode]=useState('walking');
  const blocks=[...(blocksByDay[day]||[])].sort((a,b)=>a.startMin-b.startMin||a.endMin-b.endMin);
  return <section aria-label="Class Routes" className="space-y-4">
    <div className="flex flex-wrap items-center justify-between gap-2"><div><h3 className="font-extrabold text-emu-dark text-lg">Class Routes</h3><p className="text-xs text-gray-600">{termLabel} · Your saved class schedule</p></div><button type="button" onClick={onBack} className="flex items-center gap-1 text-xs font-bold text-emu-green"><ArrowLeft className="w-4 h-4"/> Back to schedule</button></div>
    <div className="flex flex-wrap gap-2" aria-label="Day">{DAYS.map(d=><button type="button" key={d.code} aria-pressed={day===d.code} onClick={()=>setDay(d.code)} className={`px-3 py-2 rounded-lg text-xs font-bold ${day===d.code?'bg-emu-green text-white':'bg-gray-100 text-gray-700'}`}>{d.short}</button>)}</div>
    <div className="flex gap-2">{[['walking',Footprints,'Walk'],['driving',Car,'Drive']].map(([value,Icon,label])=><button type="button" key={value} aria-pressed={mode===value} onClick={()=>setMode(value)} className={`flex items-center gap-1 px-3 py-2 rounded-lg text-xs font-bold ${mode===value?'bg-emu-green text-white':'bg-gray-100 text-gray-700'}`}><Icon className="w-4 h-4"/>{label}</button>)}</div>
    <p className="text-xs text-gray-600">Approximate outdoor estimates use straight-line distance, an assumed detour factor and travel speed. No road or pedestrian routing is calculated. Indoor travel and parking are excluded.</p>
    <ClassLocationMap locations={blocks.filter(campus).map(b=>({key:b.key, name:b.building, course:b.course, point:point(b)})).filter(b=>b.point)} />
    {!blocks.length && <p className="text-sm text-gray-600">No timed classes on this day.</p>}
    {blocks.map((b,i)=>{const next=blocks[i+1];const e=next?estimate(b,next,mode):null;const gap=next?next.startMin-b.endMin:0;return <div key={b.key} className="space-y-2"><div className="rounded-lg bg-emu-light p-3"><div className="font-bold text-emu-dark">{b.course}</div><div className="text-xs text-gray-700">{b.building}{b.room?` · ${b.room}`:''} · {clock(b.startMin)} – {clock(b.endMin)}</div></div>{next&&<div className="border border-green-200 rounded-lg p-3 space-y-2"><div className="text-xs font-bold text-emu-dark">To {next.course} · {next.building}</div><div className="text-sm">{e?`${e.minutes} min · ${e.miles.toFixed(2)} mi`:'Travel estimate unavailable'}{e&&same(b,next)?' · Same building (outdoor only)':e?' · Approximate':''}</div><div className={`text-xs font-bold ${gap<0||(e&&gap<e.minutes)?'text-red-700':'text-gray-700'}`}>{gap<0?`Classes overlap by ${-gap} minutes`:e?gap<e.minutes?`Potential late arrival: ${e.minutes-gap} min`:`${gap-e.minutes} min to spare (outdoor estimate)`:`${gap} min between classes`}</div>{campus(b)&&campus(next)&&!same(b,next)&&<a href={maps(b,next,mode)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-xs font-bold text-emu-green"><Navigation className="w-4 h-4"/> View directions in Google Maps</a>}</div>}</div>})}
    {!!unscheduled?.length&&<p className="text-xs text-gray-600">{unscheduled.length} unscheduled or TBA class(es) excluded from timed routes.</p>}
  </section>;
}
````

---

## `my-react-app/frontend_map/src/components/ClassLocationMap.jsx` (42 lines)

````jsx
import React, {useEffect, useRef, useState} from 'react';
import {loadMaps, googleConfigured} from './googleRouting.mjs';
export default function ClassLocationMap({locations}) {
  const host=useRef(null);
  const [enabled,setEnabled]=useState(false);
  const [status,setStatus]=useState('');
  const signature=JSON.stringify(locations);
  useEffect(()=>{
    if(!enabled || !googleConfigured || !host.current) return;
    let active=true, markers=[];
    const points=JSON.parse(signature);
    if(!points.length){setStatus('No known building coordinates for this day.');return;}
    setStatus('Loading map…');
    (async()=>{
      try {
        await loadMaps();
        if(!active)return;
        const maps=globalThis.google.maps;
        const position=p=>({lat:p.point[0],lng:p.point[1]});
        const map=new maps.Map(host.current,{center:position(points[0]),zoom:16,mapTypeControl:false,streetViewControl:false});
        const bounds=new maps.LatLngBounds();
        const unique=new Map();
        points.forEach(p=>{const k=p.point.join(',');if(!unique.has(k))unique.set(k,{...p,courses:[]});unique.get(k).courses.push(p.course);});
        for(const p of unique.values()){
          const pos=position(p);bounds.extend(pos);
          markers.push(new maps.Marker({map,position:pos,title:`${p.name}: ${p.courses.join(', ')}`}));
        }
        if(unique.size>1)map.fitBounds(bounds,40);
        setStatus('');
      }catch{if(active)setStatus('Google Map unavailable. Estimates and directions links still work.');}
    })();
    return ()=>{active=false;markers.forEach(m=>m.setMap(null));};
  },[enabled,signature]);
  return <div className="rounded-lg border border-green-200 p-3 space-y-2">
    <div className="flex items-center justify-between gap-2"><h4 className="text-xs font-bold text-emu-dark">Class locations</h4><button type="button" disabled={!googleConfigured || !locations.length} onClick={()=>setEnabled(v=>!v)} className="text-xs font-bold text-emu-green disabled:opacity-50">{enabled?'Hide map':'Show Google Map'}</button></div>
    {!googleConfigured&&<p className="text-xs text-gray-600">Map key not configured. Estimates and directions links remain available.</p>}
    {!locations.length&&<p className="text-xs text-gray-600">No known building coordinates for this day.</p>}
    {enabled&&locations.length>0&&<div ref={host} className="w-full rounded-lg" style={{height:260}} aria-label="Google Map of class building locations"/>}
    {enabled&&status&&<p role="status" className="text-xs text-gray-600">{status}</p>}
    <p className="text-xs text-gray-600">Building pins only; use the directions links for mapped routes.</p>
  </div>;
}
````

---

## `my-react-app/frontend_map/src/components/googleRouting.mjs` (19 lines)

````javascript
const key = import.meta.env?.VITE_GOOGLE_MAPS_API_KEY?.trim();
export const googleConfigured = Boolean(key);
let loading;
export function loadMaps() {
  if (!key) return Promise.reject(new Error("Missing Google Maps key"));
  if (globalThis.google?.maps?.importLibrary) return Promise.resolve();
  if (!loading) loading = new Promise((resolve,reject)=>{
    const script=document.createElement("script");
    const callback="__emuClassRoutesReady";
    const finish=(error)=>{clearTimeout(timer);delete globalThis[callback];if(error){script.remove();reject(error);}else resolve();};
    const timer=setTimeout(()=>finish(new Error("Google Maps load timeout")),20000);
    globalThis[callback]=()=>finish();
    script.onerror=()=>finish(new Error("Google Maps failed to load"));
    script.src=`https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(key)}&v=weekly&loading=async&callback=${callback}`;
    script.async=true;
    document.head.append(script);
  }).catch(error=>{loading=undefined;throw error;});
  return loading;
}
````

---

## `my-react-app/frontend_map/src/data/index.js` (18 lines)

````javascript
/**
 * Multi-school data registry entry point.
 * Exposes `SCHOOLS` metadata list and `SCHOOL_DATA` keyed by `school.id`
 * so `App.jsx` can dynamically switch between supported universities.
 */
import { DATA as EMU_DATA } from "./emu";
import { DATA as UMICH_DATA } from "./umich";
import { DATA as WCC_DATA } from "./wcc";
import { SCHOOLS } from "./schools";

export { SCHOOLS };

/** Per-school domain bundles (locations, attractions, seed events, floor parsers). */
export const SCHOOL_DATA = {
  emu: EMU_DATA,
  umich: UMICH_DATA,
  wcc: WCC_DATA,
};
````
---

## `my-react-app/frontend_map/src/data/schools.js` (9 lines)

````javascript
/**
 * Ordered list of enabled university configurations rendered in the header dropdown.
 * The first entry providing `map.type === "webmap"` anchors the shared ArcGIS WebMap.
 */
import { EMU_SCHOOL } from "./emu/school";
import { UMICH_SCHOOL } from "./umich/school";
import { WCC_SCHOOL } from "./wcc/school";

export const SCHOOLS = [EMU_SCHOOL, UMICH_SCHOOL, WCC_SCHOOL];
````
---

## `my-react-app/frontend_map/src/data/emu/index.js` (39 lines)

````javascript
/**
 * Eastern Michigan University (EMU) domain data aggregator.
 * Combines campus locations, regional attractions, seed events/requests,
 * and room-to-floor parsing utilities into the standardized `DATA` contract.
 */
import { ATTRACTIONS_BY_REGION, ATTRACTION_REGIONS } from "./attractions";
import { parseRoomFloor } from "./buildingFloors";
import {
  ACADEMIC_BUILDINGS,
  BUDDY_TIPS,
  DEFAULT_EVENT_LOCATION,
  FOOD_LOCATIONS,
  INITIAL_FALL_CLASSES,
  LOCATION_ALIASES,
  POINTS_OF_INTEREST,
  LOCATION_QUERY_REPLACEMENTS,
  VERIFIED_COORDINATES,
} from "./locations";
import { EVENT_IMAGE_FIX, SEED_EVENTS, SEED_REQUESTS } from "./events";

export const DATA = {
  academicBuildings: ACADEMIC_BUILDINGS,
  attractions: {
    byRegion: ATTRACTIONS_BY_REGION,
    regions: ATTRACTION_REGIONS,
  },
  buddyTips: BUDDY_TIPS,
  defaultEventLocation: DEFAULT_EVENT_LOCATION,
  eventImageFix: EVENT_IMAGE_FIX,
  foodLocations: FOOD_LOCATIONS,
  initialFallClasses: INITIAL_FALL_CLASSES,
  locationAliases: LOCATION_ALIASES,
  locationQueryReplacements: LOCATION_QUERY_REPLACEMENTS,
  pointsOfInterest: POINTS_OF_INTEREST,
  parseRoomFloor,
  seedEvents: SEED_EVENTS,
  seedRequests: SEED_REQUESTS,
  verifiedCoordinates: VERIFIED_COORDINATES,
};
````

---

## `my-react-app/frontend_map/src/data/emu/school.js` (38 lines)

````javascript
/**
 * Eastern Michigan University (EMU) school configuration.
 * Defines Firestore public collection names, static class catalog paths,
 * Josh's handmade ArcGIS WebMap portal item ID, and campus presets.
 */
export const EMU_SCHOOL = {
  id: "emu",
  name: "Eastern Michigan University",
  shortName: "EMU",
  defaultCampusId: "main",
  publicDataCollections: {
    events: "events",
    eventRequests: "event_requests",
    chats: "campus_chats",
  },
  catalog: {
    indexUrl: "/data/catalog-index.json",
    manualEntry: true,
  },
  map: {
    type: "webmap",
    itemId: "bf9349e436fd4cdca9f01a2b94390f81",
  },
  campuses: [
    {
      id: "main",
      name: "Main Campus",
      center: [-83.6255, 42.2498],
      zoom: 15.5,
    },
    {
      id: "west",
      name: "West Campus",
      center: [-83.6465, 42.2548],
      zoom: 16.5,
    },
  ],
};
````

---

## `my-react-app/frontend_map/src/data/emu/locations.js` (263 lines)

````javascript
/**
 * EMU campus coordinates, Swoop Buddy tips, ArcGIS search aliases/fallbacks,
 * dining halls, academic buildings, essential POIs, and initial starter schedule.
 */

/** Default location pre-populated in the Create Event modal for EMU. */
export const DEFAULT_EVENT_LOCATION = {
  name: "EMU Student Center",
  lng: -83.6273,
  lat: 42.2507,
};

/** Contextual campus tips spoken/displayed by Swoop Buddy on click. */
export const BUDDY_TIPS = [
  "Swoop here! Click an event, explore campus tabs, or hit \"ATTENDING!!!\" to gain XP!",
  "Check out the Food tab for Dining Dollars & Student Center hours!",
  'Submit a campus event with "+ Create Event" to earn +30 XP when approved!',
  "Need to find Pray-Harrold or Sill Hall? Hit Locate on any building card!",
];

/** Alternate naming rules bridging UI labels and ArcGIS FeatureLayer attributes. */
export const LOCATION_ALIASES = [
  {
    needles: ["halle", "library"],
    aliases: ["Hall-E", "Halle Library", "Library"],
  },
  {
    needles: ["eateries"],
    aliases: ["Eastern Eateries", "Eateries"],
  },
  {
    needles: ["commons"],
    aliases: ["The Commons", "Commons"],
  },
  {
    needles: ["crossroads"],
    aliases: ["Crossroads Marketplace", "Crossroads"],
  },
  {
    needles: ["student center"],
    aliases: ["EMU Student Center", "Student Center"],
  },
  {
    needles: ["rec/im", "rec im"],
    aliases: ["Rec/IM", "Rec IM", "Recreation & Intramural Center"],
  },
];

/** Regex prefixes/suffixes stripped during ArcGIS FeatureLayer attribute matching. */
export const LOCATION_QUERY_REPLACEMENTS = [
  { pattern: /^EMU\s+/i, replacement: "" },
  { pattern: /^Bruce T\.\s+/i, replacement: "" },
  { pattern: /\s+Science Complex$/i, replacement: "" },
  { pattern: /\s+Building$/i, replacement: "" },
];

/** Canonical fallback WGS84 coordinates used when ArcGIS layer feature lookup misses. */
export const VERIFIED_COORDINATES = {
  "rynearson stadium": { lng: -83.6473, lat: 42.2558 },
  "george gervin gameabove center": { lng: -83.6458, lat: 42.2536 },
  "gameabove center": { lng: -83.6458, lat: 42.2536 },
  "emu student center": { lng: -83.6273, lat: 42.2507 },
  "student center": { lng: -83.6273, lat: 42.2507 },
  "the commons": { lng: -83.6266, lat: 42.2518 },
  "commons": { lng: -83.6266, lat: 42.2518 },
  "bruce t. halle library": { lng: -83.6256, lat: 42.2473 },
  "halle library": { lng: -83.6256, lat: 42.2473 },
  "hall-e": { lng: -83.6256, lat: 42.2473 },
  "library": { lng: -83.6256, lat: 42.2473 },
  "eastern eateries": { lng: -83.6275, lat: 42.2496 },
  "eateries": { lng: -83.6275, lat: 42.2496 },
  "crossroads marketplace": { lng: -83.6258, lat: 42.2454 },
  "crossroads": { lng: -83.6258, lat: 42.2454 },
  "pray-harrold": { lng: -83.6223, lat: 42.2494 },
  "sill hall": { lng: -83.6193, lat: 42.2484 },
  "strong hall": { lng: -83.6258, lat: 42.2492 },
  "mark jefferson science complex": { lng: -83.6263, lat: 42.2481 },
  "mark jefferson": { lng: -83.6263, lat: 42.2481 },
  "owen building": { lng: -83.6163, lat: 42.2414 },
  "owen college of business": { lng: -83.6163, lat: 42.2414 },
  "pease auditorium": { lng: -83.6197, lat: 42.2465 },
  "mckenny hall": { lng: -83.6214, lat: 42.2464 },
  "university park": { lng: -83.6247, lat: 42.2494 },
  "rec/im": { lng: -83.6285, lat: 42.2533 },
  "snow health center": { lng: -83.6278, lat: 42.2476 },
  "public safety": { lng: -83.6312, lat: 42.2548 },
  "parking structure": { lng: -83.6286, lat: 42.2498 },
};

/** On-campus EMU dining venues displayed in the Food tab. */
export const FOOD_LOCATIONS = [
  {
    id: "food-1",
    name: "The Commons",
    address: "900 Oakwood St, Ypsilanti, MI",
    hours: "7:00 AM – 9:00 PM",
    payment: "Meal Swipes • Dining Dollars • Card",
    highlights:
      "All-you-care-to-eat dining hall with rotating global stations, brick-oven pizza, and allergen-friendly kitchen.",
    tag: "Dining Hall",
    lng: -83.6266,
    lat: 42.2518,
  },
  {
    id: "food-2",
    name: "Student Center",
    address: "900 Oakwood St (1st Floor)",
    hours: "7:30 AM – 10:00 PM",
    payment: "Dining Dollars • Flex • Card",
    highlights:
      "Features Starbucks, Panda Express, Wendy’s, Smashburger, and Boar’s Head Deli.",
    tag: "Food Court",
    lng: -83.6273,
    lat: 42.2507,
  },
  {
    id: "food-4",
    name: "Crossroads Marketplace",
    address: "850 W Cross St",
    hours: "9:00 AM – 12:00 AM",
    payment: "Meal Exchange • Dining Dollars • Card",
    highlights:
      "Late-night campus market with hot grill specials, smoothies, snacks, and grocery essentials.",
    tag: "Marketplace",
    lng: -83.6258,
    lat: 42.2454,
  },
  {
    id: "food-5",
    name: "Eastern Eateries",
    address: "850 W Circle Dr",
    hours: "11:00 AM – 11:00 PM",
    payment: "Meal Exchange • Dining Dollars",
    highlights:
      "Popular residence hall eatery serving custom subs, flatbreads, wings, and baked treats.",
    tag: "Eatery",
    lng: -83.6275,
    lat: 42.2496,
  },
];

/** Featured EMU academic buildings listed under the Classes tab and manual class picker. */
export const ACADEMIC_BUILDINGS = [
  {
    id: "class-1",
    name: "Pray-Harrold",
    code: "PH",
    departments:
      "College of Arts & Sciences • Communication • History • Economics • English",
    rooms: "Floors 1–7 (Rooms 101–714)",
    desc: "EMU’s largest classroom building located right on the central campus quad.",
    lng: -83.6223,
    lat: 42.2494,
  },
  {
    id: "class-2",
    name: "Sill Hall",
    code: "SILL",
    departments:
      "GameAbove College of Engineering & Technology • Computer Science • Cybersecurity",
    rooms: "Labs 102–245 • Esports Arena",
    desc: "Recently modernized engineering and technology hub with robotics and simulation labs.",
    lng: -83.6193,
    lat: 42.2484,
  },
  {
    id: "class-3",
    name: "Strong Hall",
    code: "STRG",
    departments: "Physics & Astronomy • Geography & Geology • EMU Planetarium",
    rooms: "Rooms 100–430 • Rooftop Observatory",
    desc: "Home to physical sciences, GIS labs, and the iconic spherical EMU Planetarium.",
    lng: -83.6258,
    lat: 42.2492,
  },
  {
    id: "class-4",
    name: "Mark Jefferson Science Complex",
    code: "MJ",
    departments: "Biology • Chemistry • Psychology • Environmental Science",
    rooms: "Atrium Lecture Halls • Research Wings A–D",
    desc: "State-of-the-art science research complex featuring a five-story glass atrium and greenhouse.",
    lng: -83.6263,
    lat: 42.2481,
  },
  {
    id: "class-5",
    name: "Owen Building",
    code: "OWEN",
    departments: "Accounting • Finance • Management • Marketing • Supply Chain",
    rooms: "Floors 1–4 • Ethos Trading Lab",
    desc: "Located near downtown Ypsilanti, connecting business students directly with regional industry.",
    lng: -83.6163,
    lat: 42.2414,
  },
];

/** Campus support, safety, transit, fitness, and library POIs shown in the POIs tab. */
export const POINTS_OF_INTEREST = [
  {
    id: "poi-1",
    name: "Rec/IM",
    type: "Recreation & Fitness",
    hours: "Mon–Fri 6:00 AM – 11:00 PM",
    contact: "(734) 487-1338",
    desc: "Indoor running track, weight rooms, lap pool, basketball/racquetball courts, and intramural sports.",
    lng: -83.6285,
    lat: 42.2533,
  },
  {
    id: "poi-2",
    name: "CAPS (Counseling & Psychological Services)",
    type: "Health & Counseling",
    hours: "Mon–Fri 8:00 AM – 5:00 PM",
    contact: "(734) 487-1122",
    desc: "University Health Services, on-site pharmacy, immunization clinic, and Counseling & Psychological Services (CAPS).",
    lng: -83.6278,
    lat: 42.2476,
  },
  {
    id: "poi-3",
    name: "Public Safety",
    type: "Campus Safety",
    hours: "24/7 Dispatch & Patrol",
    contact: "(734) 487-1222",
    desc: "Located at 1200 Oakwood St. Provides 24/7 emergency response, SafeWalk escorts, and lost & found.",
    lng: -83.6312,
    lat: 42.2548,
  },
  {
    id: "poi-4",
    name: "Parking Structure",
    type: "Transit & Parking",
    hours: "24/7 Access • ParkEMU",
    contact: "(734) 487-3450",
    desc: "Main commuter parking structure and visitor metered parking adjacent to the Student Center and McKenny.",
    lng: -83.6286,
    lat: 42.2498,
  },
  {
    id: "poi-5",
    name: "Halle Library",
    type: "Library & IT Helpdesk",
    hours: "Open 24/5 During Semesters",
    contact: "(734) 487-0020",
    desc: "Four floors of collaborative & quiet study spaces, University Archives, and Student IT Support Desk.",
    lng: -83.6256,
    lat: 42.2473,
  },
];

/** Starter Fall 2026 schedule pre-loaded for brand-new guest/student profiles. */
export const INITIAL_FALL_CLASSES = [
  {
    id: "c-init-1",
    term: "202710",
    course: "COSC 311",
    building: "Pray-Harrold",
    time: "MW 10:00 AM - 11:50 AM",
    lng: -83.6223,
    lat: 42.2494,
  },
];
````

---

## `my-react-app/frontend_map/src/data/emu/attractions.js` (187 lines)

````javascript
/**
 * EMU regional Attractions & Landmarks dataset.
 * Defines the sub-region tab definitions (`Campus` and `Ypsi`) along with
 * their map viewport defaults and curated landmark points plotted on the ArcGIS GraphicsLayer.
 */

/** Sub-region switcher tabs for the EMU Attractions view. */
export const ATTRACTION_REGIONS = [
  {
    id: "Campus",
    label: "Campus",
    heading: "CAMPUS ATTRACTIONS & LANDMARKS",
    mapCenter: [-83.6255, 42.2498],
    mapZoom: 15.5,
    skipCampusFeatureLookup: false,
  },
  {
    id: "Ypsi",
    label: "Ypsi",
    heading: "YPSI ATTRACTIONS & LANDMARKS",
    mapCenter: [-83.6135, 42.2455],
    mapZoom: 14.5,
    skipCampusFeatureLookup: true,
  },
];

/** Landmarks grouped by region key (`Campus`, `Ypsi`). */
export const ATTRACTIONS_BY_REGION = {
  Campus: [
    {
      id: "attr-1",
      name: "Rynearson Stadium",
      region: "Campus",
      category: "Athletics",
      established: "1969 • Capacity 30,200",
      address: "799 N. Hewitt Rd., Ypsilanti, MI 48197",
      desc: "Home of EMU Eagles Football, renowned nationwide for its signature gray FieldTurf.",
      lng: -83.6473,
      lat: 42.2558,
    },
    {
      id: "attr-2",
      name: "George Gervin GameAbove Center",
      region: "Campus",
      category: "Arena & Events",
      established: "1998 • Capacity 8,824",
      address: "799 N. Hewitt Rd., Ypsilanti, MI 48197",
      desc: "Premier multi-purpose arena hosting Eagles Men’s & Women’s Basketball, concerts, and commencement.",
      lng: -83.6458,
      lat: 42.2536,
    },
    {
      id: "attr-3",
      name: "Pease Auditorium",
      region: "Campus",
      category: "Historic Landmark",
      established: "1914 • Neoclassical Architecture",
      address: "494 College Pl., Ypsilanti, MI 48197",
      desc: "Historic concert hall hosting School of Music symphonies, guest lectures, and cultural showcases.",
      lng: -83.6197,
      lat: 42.2465,
    },
    {
      id: "attr-4",
      name: "McKenny Hall",
      region: "Campus",
      category: "Historic Union",
      established: "1931 • Collegiate Gothic",
      address: "878 Cross St., Ypsilanti, MI 48197",
      desc: "Historic landmark on Cross Street that opened as the first student union at a teachers college in the US.",
      lng: -83.6214,
      lat: 42.2464,
    },
    {
      id: "attr-5",
      name: "University Park",
      region: "Campus",
      category: "Campus Nature",
      established: "Central Campus Oasis",
      address: "900 Oakwood St., Ypsilanti, MI 48197",
      desc: "Scenic campus pond, fountain, walking trails, and outdoor amphitheater beside the Student Center.",
      lng: -83.6247,
      lat: 42.2494,
    },
  ],
  Ypsi: [
    {
      id: "ypsi-1",
      name: "Ypsilanti Water Tower",
      region: "Ypsi",
      category: "Historic Landmark",
      established: "1890 • 147-ft Limestone Tower",
      address: "W. Cross St. & Washtenaw Ave., Ypsilanti, MI 48197",
      desc: "Iconic 19th-century limestone water tower standing beside EMU's campus and a beloved symbol of Ypsilanti.",
      lng: -83.6247,
      lat: 42.2456,
    },
    {
      id: "ypsi-2",
      name: "Depot Town",
      region: "Ypsi",
      category: "Historic District",
      established: "1870s • Shops & Dining",
      address: "E. Cross St. & N. River St., Ypsilanti, MI 48198",
      desc: "Vibrant 19th-century commercial district along the Huron River featuring brick storefronts, cafes, and local boutiques.",
      lng: -83.6106,
      lat: 42.2459,
    },
    {
      id: "ypsi-3",
      name: "Michigan Firehouse Museum",
      region: "Ypsi",
      category: "Museum",
      established: "1898 Historic Firehouse",
      address: "110 W. Cross St., Ypsilanti, MI 48197",
      desc: "Showcases firefighting history, vintage fire trucks, and antique gear inside a preserved 1898 firehouse.",
      lng: -83.6142,
      lat: 42.2461,
    },
    {
      id: "ypsi-4",
      name: "Ypsilanti Automotive Heritage Museum",
      region: "Ypsi",
      category: "Museum",
      established: "Last Operating Hudson Dealership",
      address: "100 E. Cross St., Ypsilanti, MI 48198",
      desc: "Celebrates Ypsilanti's rich automotive legacy with rare Hudson, Kaiser-Frazer, and Tucker exhibits in Depot Town.",
      lng: -83.6081,
      lat: 42.2458,
    },
    {
      id: "ypsi-5",
      name: "Riverside Park",
      region: "Ypsi",
      category: "Park & Riverfront",
      established: "Huron River • Festival Hub",
      address: "2 E. Cross St., Ypsilanti, MI 48198",
      desc: "Scenic riverside green space connecting Depot Town and downtown Ypsilanti, hosting summer festivals and trails.",
      lng: -83.6111,
      lat: 42.2431,
    },
    {
      id: "ypsi-6",
      name: "Frog Island Park",
      region: "Ypsi",
      category: "Park & Amphitheater",
      established: "Huron River • B2B Trail",
      address: "699 Rice St., Ypsilanti, MI 48198",
      desc: "Popular riverfront park with an outdoor amphitheater, athletic fields, and direct access to the Border-to-Border Trail.",
      lng: -83.6117,
      lat: 42.2472,
    },
    {
      id: "ypsi-7",
      name: "Ypsilanti Historical Museum & Archives",
      region: "Ypsi",
      category: "Historic Mansion",
      established: "1860 Victorian Mansion",
      address: "220 N. Huron St., Ypsilanti, MI 48197",
      desc: "Restored 1860 Italianate Victorian mansion featuring period rooms, local artifacts, and city archives.",
      lng: -83.6127,
      lat: 42.2447,
    },
    {
      id: "ypsi-8",
      name: "Riverside Arts Center",
      region: "Ypsi",
      category: "Arts & Culture",
      established: "Community Theater & Gallery",
      address: "76 N. Huron St., Ypsilanti, MI 48197",
      desc: "Downtown hub for visual arts exhibitions, live community theater, and creative workshops.",
      lng: -83.6125,
      lat: 42.2428,
    },
    {
      id: "ypsi-9",
      name: "Michigan Flight Museum (formerly Yankee Air Museum)",
      region: "Ypsi",
      category: "Aviation Museum",
      established: "Nearby • Willow Run Airport",
      address: "47884 D St., Belleville, MI 48111",
      desc: "Smithsonian-affiliated aviation museum at Willow Run Airport featuring historic aircraft and Rosie the Riveter history.",
      lng: -83.5081,
      lat: 42.239,
    },
  ],
};
````

---

## `my-react-app/frontend_map/src/data/emu/events.js` (97 lines)

````javascript
/**
 * Initial EMU campus events and pending approval requests seeded into Firestore
 * when the public `events` collection is empty, plus legacy image URL sanitization.
 */

/** Default approved campus events shown on the Events tab. */
export const SEED_EVENTS = [
  {
    seedId: "seed_event_1",
    title: "EMU Game Day Tailgate",
    time: "2026-11-14T12:00",
    location: "Rynearson Stadium",
    lng: -83.6473,
    lat: 42.2558,
    badge: "Sports",
    attendingCount: 142,
    image:
      "https://upload.wikimedia.org/wikipedia/commons/thumb/4/41/WaltDrone4_081524.jpg/960px-WaltDrone4_081524.jpg",
    desc: "Come support the Eagles at The Factory! Free food, live DJ music, and lawn games before kickoff.",
  },
  {
    seedId: "seed_event_2",
    title: "Student Center Pizza Night",
    time: "2026-11-18T18:00",
    location: "EMU Student Center",
    lng: -83.6273,
    lat: 42.2507,
    badge: "Free Food",
    attendingCount: 89,
    image:
      "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=600&q=80",
    desc: "Meet fellow Eagles and enjoy free pizza hosted by EMU Student Government on the 1st floor patio.",
  },
  {
    seedId: "seed_event_3",
    title: "Halle Library Late-Night Study Jam",
    time: "2026-11-20T20:00",
    location: "Bruce T. Halle Library",
    lng: -83.6256,
    lat: 42.2473,
    badge: "Academic",
    attendingCount: 64,
    image:
      "https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=600&q=80",
    desc: "Complimentary coffee, study snacks, and drop-in peer tutoring ahead of finals week.",
  },
];

/** Default pending event submissions populating the REQUESTS approval queue. */
export const SEED_REQUESTS = [
  {
    seedId: "seed_req_1",
    title: "Eagles Esports Rocket League Open",
    time: "2026-11-21T17:30",
    location: "Sill Hall",
    lng: -83.6193,
    lat: 42.2484,
    badge: "Social",
    submittedBy: "Alex M. (Computer Science)",
    image:
      "https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=600&q=80",
    desc: "3v3 campus Rocket League tournament open to all EMU students with prizes for top teams.",
  },
  {
    seedId: "seed_req_2",
    title: "Sunset Yoga at University Park",
    time: "2026-11-22T16:30",
    location: "University Park",
    lng: -83.6247,
    lat: 42.2494,
    badge: "Social",
    submittedBy: "Maya R. (Rec/IM Wellness)",
    image:
      "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&w=600&q=80",
    desc: "Unwind by the campus lake with a beginner-friendly guided yoga session. Mats provided!",
  },
  {
    seedId: "seed_req_3",
    title: "Ypsi Student Startup Pitch Night",
    time: "2026-11-24T18:30",
    location: "Owen Building",
    lng: -83.6163,
    lat: 42.2414,
    badge: "Academic",
    submittedBy: "Jordan T. (College of Business)",
    image:
      "https://images.unsplash.com/photo-1556761175-5973dc0f32e7?auto=format&fit=crop&w=600&q=80",
    desc: "Pitch your business idea in 3 minutes to local Ypsilanti founders and EMU faculty mentors.",
  },
];

/** Automatic repair rule replacing broken Google redirect image URLs in older Firestore docs. */
export const EVENT_IMAGE_FIX = {
  invalidSubstring: "google.com/imgres",
  image:
    "https://upload.wikimedia.org/wikipedia/commons/thumb/4/41/WaltDrone4_081524.jpg/960px-WaltDrone4_081524.jpg",
};
````

---

## `my-react-app/frontend_map/src/data/emu/buildingFloors.js` (238 lines)

````javascript
/**
 * EMU Academic Building Floor Configuration & Room-to-Floor Parser
 * Maps canonical building names (and common catalog aliases) to their ordered
 * floor stacks (`LL`, `G`, `1`..`N`) and special named rooms (e.g., `AUD`, `GYMA`).
 */

/** Canonical floor definitions for all EMU on-campus instructional buildings. */
export const BUILDING_FLOORS = {
  "Alexander Music Building": {
    floors: ["1", "2"],
  },
  "Bowen Field House": {
    floors: ["1"],
  },
  "Ford Hall": {
    floors: ["1", "2"],
  },
  "Halle Library": {
    floors: ["G", "1", "2", "3", "4"],
  },
  "Hill Hall": {
    floors: ["1", "2", "3"],
  },
  "Honors College": {
    floors: ["1", "2"],
    specialRooms: {
      AUD: "1",
      "RECEP RM": "1",
    },
  },
  "Judy Sturgis Hill Building": {
    floors: ["LL", "1", "2"],
  },
  "Mark Jefferson Science Complex": {
    floors: ["LL", "1", "2", "3", "4", "5"],
  },
  "Marshall Building": {
    floors: ["1", "2", "3"],
  },
  "McKenny Hall": {
    floors: ["LL", "1", "2", "3"],
  },
  "Owen Building": {
    floors: ["1", "2", "3", "4"],
  },
  "Pease Auditorium": {
    floors: ["1", "2"],
  },
  "Porter Building": {
    floors: ["1", "2", "3"],
  },
  "Pray-Harrold": {
    floors: ["1", "2", "3", "4", "5", "6", "7"],
  },
  "Psychology Clinic": {
    floors: ["1"],
    specialRooms: {
      MULT: "1",
    },
  },
  "Rackham Hall": {
    floors: ["1", "2"],
  },
  "Rec/IM": {
    floors: ["1", "2", "3", "4", "5"],
  },
  "Sherzer Hall": {
    floors: ["1", "2", "3", "4"],
  },
  "Sill Hall": {
    floors: ["1", "2", "3"],
  },
  "Strong Hall": {
    floors: ["LL", "1", "2"],
  },
  "The Commons": {
    floors: ["LL", "1"],
  },
  "Warner Building": {
    floors: ["1", "2"],
    specialRooms: {
      GYMA: "1",
      GYMC: "1",
    },
  },
  "Windgate Arts Complex": {
    floors: ["1"],
  },
};

/** Case-insensitive aliases bridging legacy/catalog names to canonical `BUILDING_FLOORS` keys. */
const BUILDING_ALIASES = {
  "mark jefferson": "Mark Jefferson Science Complex",
  "bruce t. halle library": "Halle Library",
  "owen college of business": "Owen Building",
  "commons": "The Commons",
};

const NORMALIZED_BUILDING_LOOKUP = new Map(
  Object.keys(BUILDING_FLOORS).map((name) => [name.toLowerCase(), name])
);

/** Upper sanity bound for dynamically expanding numeric floors from unusual room numbers. */
const MAX_DYNAMIC_FLOOR = 15;

/**
 * Looks up the floor stack and special room dictionary for a building name or alias.
 * Returns a defensive copy or `null` if the building is unknown.
 */
export function getBuildingFloorConfig(buildingName) {
  if (!buildingName || typeof buildingName !== "string") return null;
  const trimmed = buildingName.trim();
  if (!trimmed) return null;

  const lower = trimmed.toLowerCase();
  const canonical =
    NORMALIZED_BUILDING_LOOKUP.get(lower) || BUILDING_ALIASES[lower];
  if (!canonical || !BUILDING_FLOORS[canonical]) return null;

  const entry = BUILDING_FLOORS[canonical];
  return {
    floors: [...entry.floors],
    specialRooms: { ...(entry.specialRooms || {}) },
  };
}

/** Converts a floor key (`LL`, `G`, `"3"`) into a human-readable accessibility label. */
export function formatFloorLabel(floorKey) {
  if (!floorKey) return null;
  if (floorKey === "LL") return "Lower Level";
  if (floorKey === "G") return "Ground Floor";
  return `Floor ${floorKey}`;
}

/**
 * Resolves which floor of `buildingName` corresponds to `room`.
 * Handles special named rooms, `LL`/`L`/`B` basement prefixes, wing prefixes (e.g., `B102`),
 * 2-digit ground/lower-level numbers, and 3-4 digit `floor * 100 + room` conventions.
 */
export function parseRoomFloor(buildingName, room) {
  const config = getBuildingFloorConfig(buildingName);
  if (!config) {
    return {
      floors: [],
      activeFloor: null,
      floorLabel: null,
      status: "unknown-building",
    };
  }

  const floors = [...config.floors];
  if (room === null || room === undefined || String(room).trim() === "") {
    return {
      floors,
      activeFloor: null,
      floorLabel: null,
      status: "no-room",
    };
  }

  const normalizedRoom = String(room).trim().toUpperCase();

  if (config.specialRooms[normalizedRoom]) {
    const activeFloor = config.specialRooms[normalizedRoom];
    return {
      floors,
      activeFloor,
      floorLabel: formatFloorLabel(activeFloor),
      status: "matched",
    };
  }

  if (/^(?:LL|L|B)\s*\d+/i.test(normalizedRoom)) {
    const activeFloor = floors.includes("G") && !floors.includes("LL") ? "G" : "LL";
    if (!floors.includes(activeFloor)) {
      floors.unshift(activeFloor);
    }
    return {
      floors,
      activeFloor,
      floorLabel: formatFloorLabel(activeFloor),
      status: "matched",
    };
  }

  const withoutWingPrefix = normalizedRoom.replace(/^[A-Z]+(?=\d)/, "");
  const numMatch = withoutWingPrefix.match(/^(\d+)/);
  if (!numMatch) {
    return {
      floors,
      activeFloor: null,
      floorLabel: null,
      status: "unparsed-room",
    };
  }

  const num = Number(numMatch[1]);
  let activeFloor;

  if (num < 100) {
    if (floors.includes("LL")) {
      activeFloor = "LL";
    } else if (floors.includes("G")) {
      activeFloor = "G";
    } else {
      activeFloor = "1";
    }
  } else {
    const floorNum = Math.floor(num / 100);
    if (floorNum < 1 || floorNum > MAX_DYNAMIC_FLOOR) {
      return {
        floors,
        activeFloor: null,
        floorLabel: null,
        status: "unparsed-room",
      };
    }
    activeFloor = String(floorNum);

    if (!floors.includes(activeFloor)) {
      const numericFloors = floors
        .map((f) => Number(f))
        .filter((n) => Number.isInteger(n) && n > 0);
      let topFloor = numericFloors.length > 0 ? Math.max(...numericFloors) : 0;
      while (topFloor < floorNum) {
        topFloor += 1;
        floors.push(String(topFloor));
      }
    }
  }

  return {
    floors,
    activeFloor,
    floorLabel: formatFloorLabel(activeFloor),
    status: "matched",
  };
}
````

---

## `my-react-app/frontend_map/src/data/emu/buildingFloors.test.js` (177 lines)

````javascript
/**
 * Unit test suite for `buildingFloors.js` using Node's built-in `node:test` runner.
 * Verifies coverage against `scripts/emu-buildings.json` and room-number parsing rules.
 */
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import {
  BUILDING_FLOORS,
  getBuildingFloorConfig,
  parseRoomFloor,
} from "./buildingFloors.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, "..", "..", "..", "..", "..");

test("all campus buildings in emu-buildings.json have floor configs", () => {
  const raw = fs.readFileSync(
    path.join(REPO_ROOT, "scripts", "emu-buildings.json"),
    "utf8"
  );
  const buildings = JSON.parse(raw);
  const campusNames = new Set(
    Object.values(buildings)
      .filter((b) => b.locationType === "campus")
      .map((b) => b.canonicalName)
  );

  for (const name of campusNames) {
    const config = getBuildingFloorConfig(name);
    assert.ok(config, `Expected floor config for campus building: ${name}`);
    assert.ok(
      Array.isArray(config.floors) && config.floors.length > 0,
      `Expected non-empty floors array for ${name}`
    );
  }
  assert.ok(Object.keys(BUILDING_FLOORS).length >= campusNames.size);
});

test("parses standard 3-digit room numbers", () => {
  const res = parseRoomFloor("Pray-Harrold", "503");
  assert.deepEqual(res, {
    floors: ["1", "2", "3", "4", "5", "6", "7"],
    activeFloor: "5",
    floorLabel: "Floor 5",
    status: "matched",
  });
});

test("parses lower-level L0xx rooms", () => {
  const res = parseRoomFloor("Mark Jefferson Science Complex", "L015");
  assert.deepEqual(res, {
    floors: ["LL", "1", "2", "3", "4", "5"],
    activeFloor: "LL",
    floorLabel: "Lower Level",
    status: "matched",
  });
});

test("parses wing-prefixed rooms like N110", () => {
  const res = parseRoomFloor("Alexander Music Building", "N110");
  assert.deepEqual(res, {
    floors: ["1", "2"],
    activeFloor: "1",
    floorLabel: "Floor 1",
    status: "matched",
  });
});

test("parses combined and suffixed rooms", () => {
  assert.deepEqual(parseRoomFloor("Ford Hall", "227/228"), {
    floors: ["1", "2"],
    activeFloor: "2",
    floorLabel: "Floor 2",
    status: "matched",
  });

  assert.deepEqual(parseRoomFloor("Porter Building", "300AD"), {
    floors: ["1", "2", "3"],
    activeFloor: "3",
    floorLabel: "Floor 3",
    status: "matched",
  });

  assert.deepEqual(parseRoomFloor("Halle Library", "310B"), {
    floors: ["G", "1", "2", "3", "4"],
    activeFloor: "3",
    floorLabel: "Floor 3",
    status: "matched",
  });
});

test("parses sub-100 rooms as lower level when building has LL/G", () => {
  assert.deepEqual(parseRoomFloor("Judy Sturgis Hill Building", "95"), {
    floors: ["LL", "1", "2"],
    activeFloor: "LL",
    floorLabel: "Lower Level",
    status: "matched",
  });

  assert.deepEqual(parseRoomFloor("The Commons", "21"), {
    floors: ["LL", "1"],
    activeFloor: "LL",
    floorLabel: "Lower Level",
    status: "matched",
  });
});

test("parses special named rooms and unparsed placeholders", () => {
  assert.deepEqual(parseRoomFloor("Warner Building", "gyma"), {
    floors: ["1", "2"],
    activeFloor: "1",
    floorLabel: "Floor 1",
    status: "matched",
  });

  assert.deepEqual(parseRoomFloor("Honors College", "AUD"), {
    floors: ["1", "2"],
    activeFloor: "1",
    floorLabel: "Floor 1",
    status: "matched",
  });

  assert.deepEqual(parseRoomFloor("Ford Hall", "STUB"), {
    floors: ["1", "2"],
    activeFloor: null,
    floorLabel: null,
    status: "unparsed-room",
  });
});

test("handles null, empty, and whitespace-only rooms as no-room", () => {
  for (const blank of [null, undefined, "", "   "]) {
    assert.deepEqual(parseRoomFloor("Pray-Harrold", blank), {
      floors: ["1", "2", "3", "4", "5", "6", "7"],
      activeFloor: null,
      floorLabel: null,
      status: "no-room",
    });
  }
});

test("dynamically expands floor stack above configured top floor for any building", () => {
  assert.deepEqual(parseRoomFloor("Strong Hall", "304"), {
    floors: ["LL", "1", "2", "3"],
    activeFloor: "3",
    floorLabel: "Floor 3",
    status: "matched",
  });

  assert.deepEqual(parseRoomFloor("Strong Hall", "410"), {
    floors: ["LL", "1", "2", "3", "4"],
    activeFloor: "4",
    floorLabel: "Floor 4",
    status: "matched",
  });

  assert.deepEqual(parseRoomFloor("Sill Hall", "405"), {
    floors: ["1", "2", "3", "4"],
    activeFloor: "4",
    floorLabel: "Floor 4",
    status: "matched",
  });
});

test("handles unknown buildings cleanly", () => {
  assert.deepEqual(parseRoomFloor("Nonexistent Hall", "101"), {
    floors: [],
    activeFloor: null,
    floorLabel: null,
    status: "unknown-building",
  });
});
````

---

## `my-react-app/frontend_map/src/data/umich/index.js` (28 lines)

````javascript
/**
 * University of Michigan (U-M) domain data aggregator.
 * Supplies regional Ann Arbor attractions, campus dining/POIs across Ann Arbor,
 * Dearborn, and Flint, and empty placeholders where U-M catalog/floor integrations
 * are not yet configured.
 */
import { ATTRACTIONS_BY_REGION, ATTRACTION_REGIONS } from "./attractions";
import { FOOD_LOCATIONS, POINTS_OF_INTEREST } from "./locations";

export const DATA = {
  academicBuildings: [],
  attractions: {
    byRegion: ATTRACTIONS_BY_REGION,
    regions: ATTRACTION_REGIONS,
  },
  buddyTips: ["Use the map to explore U-M buildings and local attractions."],
  defaultEventLocation: null,
  eventImageFix: null,
  foodLocations: FOOD_LOCATIONS,
  initialFallClasses: [],
  locationAliases: [],
  locationQueryReplacements: [],
  pointsOfInterest: POINTS_OF_INTEREST,
  parseRoomFloor: null,
  seedEvents: [],
  seedRequests: [],
  verifiedCoordinates: {},
};
````

---

## `my-react-app/frontend_map/src/data/umich/school.js` (61 lines)

````javascript
/**
 * University of Michigan (U-M) school configuration.
 * Declares isolated Firestore collections (`*_umich`), the ArcGIS U-M Building Footprints
 * FeatureLayer overlay, and Ann Arbor / Dearborn / Flint campus presets.
 */
export const UMICH_SCHOOL = {
  id: "umich",
  name: "University of Michigan",
  shortName: "U-M",
  defaultCampusId: "ann-arbor",
  publicDataCollections: {
    events: "events_umich",
    eventRequests: "event_requests_umich",
    chats: "campus_chats_umich",
  },
  catalog: null,
  map: {
    type: "layers",
    featureLayers: [
      {
        id: "umich-building-footprints",
        url: "https://services1.arcgis.com/4ezfu5dIwH83BUNL/arcgis/rest/services/UM_Building_Footprints/FeatureServer/0",
        outFields: ["*"],
        popupTemplate: {
          title: "{ObjectName}",
          content: [
            {
              type: "fields",
              fieldInfos: [
                { fieldName: "loc_ObjectNum", label: "Building number" },
                { fieldName: "loc_Campus_descr", label: "Campus" },
                { fieldName: "Building_Type", label: "Building type" },
                { fieldName: "Status", label: "Status" },
              ],
            },
          ],
        },
      },
    ],
  },
  campuses: [
    {
      id: "ann-arbor",
      name: "Ann Arbor",
      center: [-83.7382, 42.278],
      zoom: 15.5,
    },
    {
      id: "dearborn",
      name: "Dearborn",
      center: [-83.2316, 42.3223],
      zoom: 15.5,
    },
    {
      id: "flint",
      name: "Flint",
      center: [-83.688, 43.014],
      zoom: 15.5,
    },
  ],
};
````

---

## `my-react-app/frontend_map/src/data/umich/locations.js` (296 lines)

````javascript
/**
 * University of Michigan dining venues and campus POIs filtered by `campusId`
 * (`ann-arbor`, `dearborn`, `flint`) in `App.jsx`.
 */

/** U-M dining halls and campus cafes across Ann Arbor, Dearborn, and Flint. */
export const FOOD_LOCATIONS = [
  {
    id: "um-food-south-quad",
    campusId: "ann-arbor",
    name: "South Quad Dining Hall",
    address: "600 E Madison St, Ann Arbor, MI 48109",
    hours: "Hours vary by term; check U-M Dining",
    payment: "Meal plan and Dining Dollars details vary",
    highlights:
      "Residential dining hall in the South Quadrangle. Check U-M Dining for current menus and service hours.",
    tag: "Dining Hall",
    lng: -83.742117162445666,
    lat: 42.273681224735896,
  },
  {
    id: "um-food-east-quad",
    campusId: "ann-arbor",
    name: "East Quad Dining Hall",
    address: "701 E University Ave, Ann Arbor, MI 48109",
    hours: "Hours vary by term; check U-M Dining",
    payment: "Meal plan and Dining Dollars details vary",
    highlights:
      "Residential dining hall on Central Campus. Check U-M Dining for current menus and service hours.",
    tag: "Dining Hall",
    lng: -83.735141476519843,
    lat: 42.272954627409113,
  },
  {
    id: "um-food-north-quad",
    campusId: "ann-arbor",
    name: "North Quad Dining Hall",
    address: "105 S State St, Ann Arbor, MI 48109",
    hours: "Hours vary by term; check U-M Dining",
    payment: "Meal plan and Dining Dollars details vary",
    highlights:
      "Residential dining in the North Quad complex. Check U-M Dining for current menus and service hours.",
    tag: "Dining Hall",
    lng: -83.740062692026143,
    lat: 42.28076069790184,
  },
  {
    id: "um-food-mosher-jordan",
    campusId: "ann-arbor",
    name: "Mosher-Jordan Dining Hall",
    address: "200 Observatory St, Ann Arbor, MI 48109",
    hours: "Hours vary by term; check U-M Dining",
    payment: "Meal plan and Dining Dollars details vary",
    highlights:
      "Residential dining hall near the central campus athletic and residence hall area. Check U-M Dining for current menus and hours.",
    tag: "Dining Hall",
    lng: -83.731499541707649,
    lat: 42.280148722678,
  },
  {
    id: "um-food-markley",
    campusId: "ann-arbor",
    name: "Mary Markley Dining Hall",
    address: "1503 Washington Heights, Ann Arbor, MI 48109",
    hours: "Hours vary by term; check U-M Dining",
    payment: "Meal plan and Dining Dollars details vary",
    highlights:
      "Residential dining hall in Mary Markley. Check U-M Dining for current menus and service hours.",
    tag: "Dining Hall",
    lng: -83.728855212010117,
    lat: 42.280887972162972,
  },
  {
    id: "um-food-bursley",
    campusId: "ann-arbor",
    name: "Bursley Dining Hall",
    address: "1931 Duffield St, Ann Arbor, MI 48109",
    hours: "Hours vary by term; check U-M Dining",
    payment: "Meal plan and Dining Dollars details vary",
    highlights:
      "Residential dining hall on North Campus. Check U-M Dining for current menus and service hours.",
    tag: "Dining Hall",
    lng: -83.720939088442179,
    lat: 42.293735311181031,
  },
  {
    id: "um-food-pierpont",
    campusId: "ann-arbor",
    name: "Pierpont Commons Dining",
    address: "2101 Bonisteel Blvd, Ann Arbor, MI 48109",
    hours: "Hours vary; check U-M Dining",
    payment: "Payment options vary by vendor",
    highlights:
      "North Campus commons with dining options and student gathering spaces. Check U-M Dining for current vendors and hours.",
    tag: "Campus Dining",
    lng: -83.717483860177836,
    lat: 42.291122549621306,
  },
  {
    id: "um-food-dearborn-university-center",
    campusId: "dearborn",
    name: "Campus Dining - University Center",
    address: "University Center, 4901 Evergreen Rd, Dearborn, MI 48128",
    hours: "Hours vary; check U-M Dearborn Campus Dining",
    payment: "Options vary by venue",
    highlights:
      "Campus dining and vending options are available through U-M Dearborn. Check the university dining page for current vendors and hours.",
    tag: "Campus Dining",
    lng: -83.231094056057913,
    lat: 42.317171204353755,
  },
  {
    id: "um-food-dearborn-mug-life",
    campusId: "dearborn",
    name: "Mug Life Cafe",
    address: "Mardigian Library, 4901 Evergreen Rd, Dearborn, MI 48128",
    hours: "Check U-M Dearborn for current cafe hours",
    payment: "Check cafe for current options",
    highlights:
      "Cafe listed with Mardigian Library services. Check the campus page for current operating hours.",
    tag: "Cafe",
    lng: -83.232114104041585,
    lat: 42.318539175110551,
  },
  {
    id: "um-food-flint-university-center",
    campusId: "flint",
    name: "Campus Dining - Harding Mott University Center",
    address: "Harding Mott University Center, Flint, MI 48502",
    hours: "Hours vary; check U-M Flint Dining",
    payment: "Options vary by venue",
    highlights:
      "Campus dining options at the University Center. Check U-M Flint Dining for current vendors and hours.",
    tag: "Campus Dining",
    lng: -83.688320522772358,
    lat: 43.019280577101881,
  },
];

/** U-M libraries, health services, student unions, and recreation centers by campus. */
export const POINTS_OF_INTEREST = [
  {
    id: "um-poi-shapiro",
    campusId: "ann-arbor",
    name: "Shapiro Undergraduate Library",
    type: "Library & Study",
    hours: "See U-M Library for current hours",
    contact: "U-M Library",
    desc: "A Central Campus study hub for group projects and solo study, with a first-floor cafe, computers, printing, and creative media spaces.",
    lng: -83.737195309771579,
    lat: 42.275614279674734,
  },
  {
    id: "um-poi-hatcher",
    campusId: "ann-arbor",
    name: "Hatcher Graduate Library",
    type: "Library & Research",
    hours: "See U-M Library for current hours",
    contact: "U-M Library",
    desc: "U-M's largest and most historic library, with study spaces, computers, printing, and entrances on both the Diag and South University sides.",
    lng: -83.7381997803708,
    lat: 42.27612679186576,
  },
  {
    id: "um-poi-health-service",
    campusId: "ann-arbor",
    name: "University Health Service",
    type: "Health Services",
    hours: "See U-M University Health & Counseling for current hours",
    contact: "734-764-8320",
    desc: "UHC's college-health clinic offers primary care and specialty clinics, plus an on-site pharmacy, radiology, and lab services.",
    lng: -83.736692526674,
    lat: 42.279762636423648,
  },
  {
    id: "um-poi-caps",
    campusId: "ann-arbor",
    name: "UHC Counseling & Psychological Services",
    type: "Mental Health & Counseling",
    hours: "See U-M University Health & Counseling for current hours",
    contact: "734-764-8312",
    desc: "Student counseling and mental-health support through UHC, which emphasizes support, prevention, education, and treatment. Office is in Michigan Union, Suite 4079.",
    lng: -83.741540203620275,
    lat: 42.275179491703113,
  },
  {
    id: "um-poi-michigan-union",
    campusId: "ann-arbor",
    name: "Michigan Union",
    type: "Student Union",
    hours: "Hours vary; check University Unions",
    contact: "University Unions",
    desc: "Located at 530 S State St, the Michigan Union is home to UHC's CAPS office in Suite 4079, connecting students with campus counseling resources.",
    lng: -83.741540203620275,
    lat: 42.275179491703113,
  },
  {
    id: "um-poi-duderstadt",
    campusId: "ann-arbor",
    name: "Duderstadt Center",
    type: "Library & Study",
    hours: "See U-M Library for current hours",
    contact: "734-647-5747",
    desc: "The Art, Architecture, and Engineering Library is inside the Duderstadt Center. It supports study in art, design, engineering, architecture, and urban planning, with study spaces, computers, printers, and Mujo Cafe.",
    lng: -83.715792895772267,
    lat: 42.2911555852958,
  },
  {
    id: "um-poi-ncrb",
    campusId: "ann-arbor",
    name: "North Campus Recreation Building",
    type: "Recreation & Fitness",
    hours: "See U-M Rec Sports for current hours",
    contact: "U-M Rec Sports",
    desc: "North Campus recreation facility serving students and the university community.",
    lng: -83.720150633075775,
    lat: 42.295490974956287,
  },
  {
    id: "um-poi-dearborn-mardigian",
    campusId: "dearborn",
    name: "Mardigian Library",
    type: "Library & Study",
    hours: "See Mardigian Library for current hours",
    contact: "313-593-5559",
    desc: "U-M Dearborn's library offers research databases, subject guides, study-room reservations, and help from librarians.",
    lng: -83.232114104041585,
    lat: 42.318539175110551,
  },
  {
    id: "um-poi-dearborn-eic",
    campusId: "dearborn",
    name: "Environmental Interpretive Center",
    type: "Nature & Environment",
    hours: "Check U-M Dearborn for current access and program hours",
    contact: "Environmental Interpretive Center",
    desc: "Campus environmental center for nature interpretation and learning. Check ahead for current programs and building access.",
    lng: -83.237926459484925,
    lat: 42.319259121604659,
  },
  {
    id: "um-poi-dearborn-fieldhouse",
    campusId: "dearborn",
    name: "Fieldhouse and Wellness Center",
    type: "Recreation & Wellness",
    hours: "See U-M Dearborn Campus Recreation for current hours",
    contact: "Campus Recreation",
    desc: "U-M Dearborn's campus recreation and wellness facility.",
    lng: -83.228672996509189,
    lat: 42.3146165695048,
  },
  {
    id: "um-poi-dearborn-university-center",
    campusId: "dearborn",
    name: "University Center",
    type: "Campus Center",
    hours: "Hours vary; check U-M Dearborn",
    contact: "U-M Dearborn",
    desc: "Central campus hub for student services, campus activities, and dining.",
    lng: -83.231094056057913,
    lat: 42.317171204353755,
  },
  {
    id: "um-poi-flint-thompson-library",
    campusId: "flint",
    name: "Frances Willson Thompson Library",
    type: "Library & Study",
    hours: "See Thompson Library for current hours",
    contact: "Thompson Library",
    desc: "UM-Flint's library offers research guides, database access, study-room reservations, and librarian assistance.",
    lng: -83.690212158066046,
    lat: 43.018671563002528,
  },
  {
    id: "um-poi-flint-university-center",
    campusId: "flint",
    name: "Harding Mott University Center",
    type: "Campus Center",
    hours: "Hours vary; check U-M Flint",
    contact: "U-M Flint",
    desc: "Campus gathering and student-services hub in the heart of U-M Flint.",
    lng: -83.688320522772358,
    lat: 43.019280577101881,
  },
  {
    id: "um-poi-flint-recreation",
    campusId: "flint",
    name: "Flint Recreation Building",
    type: "Recreation & Fitness",
    hours: "See U-M Flint Recreation for current hours",
    contact: "U-M Flint Recreation",
    desc: "Campus recreation facility serving the U-M Flint community.",
    lng: -83.687615694751926,
    lat: 43.019965468767836,
  },
];
````

---

## `my-react-app/frontend_map/src/data/umich/attractions.js` (143 lines)

````javascript
/**
 * University of Michigan regional Attractions & Landmarks dataset (`Ann Arbor`).
 * Plotted onto the shared ArcGIS GraphicsLayer when the Attractions tab is active.
 */

/** Sub-region switcher metadata for U-M Attractions. */
export const ATTRACTION_REGIONS = [
  {
    id: "Ann Arbor",
    label: "Ann Arbor",
    heading: "ANN ARBOR ATTRACTIONS & LANDMARKS",
    mapCenter: [-83.735, 42.278],
    mapZoom: 13,
    skipCampusFeatureLookup: true,
  },
];

/** Curated Ann Arbor landmarks and museums grouped by region key. */
export const ATTRACTIONS_BY_REGION = {
  "Ann Arbor": [
    {
      id: "aa-1",
      name: 'Michigan Stadium ("The Big House")',
      region: "Ann Arbor",
      category: "Athletics Landmark",
      established: "1927 • Capacity 107,601",
      address: "1201 S. Main St., Ann Arbor, MI 48104",
      desc: "The largest stadium in the United States and iconic home of University of Michigan Wolverines football.",
      lng: -83.7488,
      lat: 42.2659,
    },
    {
      id: "aa-2",
      name: 'Nichols Arboretum ("The Arb")',
      region: "Ann Arbor",
      category: "Park & Nature",
      established: "123 Acres • Peony Garden",
      address: "1610 Washington Heights, Ann Arbor, MI 48104",
      desc: "Expansive hillside arboretum along the Huron River known for scenic walking trails and its historic Peony Garden.",
      lng: -83.7233,
      lat: 42.2813,
    },
    {
      id: "aa-3",
      name: "Zingerman's Delicatessen",
      region: "Ann Arbor",
      category: "Culinary Landmark",
      established: "Est. 1982 • Kerrytown",
      address: "422 Detroit St., Ann Arbor, MI 48104",
      desc: "World-famous Ann Arbor delicatessen celebrated for artisanal sandwiches, specialty cheeses, and baked goods.",
      lng: -83.7459,
      lat: 42.2844,
    },
    {
      id: "aa-4",
      name: "University of Michigan Museum of Art (UMMA)",
      region: "Ann Arbor",
      category: "Art Museum",
      established: "Free Admission • 20,000+ Works",
      address: "525 S. State St., Ann Arbor, MI 48109",
      desc: "One of the oldest and largest university art museums in the country, spanning global classical and contemporary art.",
      lng: -83.7397,
      lat: 42.2754,
    },
    {
      id: "aa-5",
      name: "U-M Museum of Natural History",
      region: "Ann Arbor",
      category: "Science Museum",
      established: "Dinosaurs & Planetarium",
      address: "1105 N. University Ave., Ann Arbor, MI 48109",
      desc: "Interactive science museum featuring prehistoric dinosaur skeletons, Michigan wildlife, and a domed planetarium.",
      lng: -83.7338,
      lat: 42.2792,
    },
    {
      id: "aa-6",
      name: "The Law Quadrangle (Law Quad)",
      region: "Ann Arbor",
      category: "Historic Architecture",
      established: "1924 • Collegiate Gothic",
      address: "625 S. State St., Ann Arbor, MI 48109",
      desc: "Breathtaking Collegiate Gothic courtyard and reading room modeled after Oxford and Cambridge.",
      lng: -83.7394,
      lat: 42.2739,
    },
    {
      id: "aa-7",
      name: "Michigan Theater",
      region: "Ann Arbor",
      category: "Historic Theater",
      established: "1928 Movie Palace",
      address: "603 E. Liberty St., Ann Arbor, MI 48104",
      desc: "Restored 1928 atmospheric movie palace hosting independent films, live concerts, and its historic Barton organ.",
      lng: -83.7419,
      lat: 42.2797,
    },
    {
      id: "aa-8",
      name: "Nickels Arcade",
      region: "Ann Arbor",
      category: "Historic Landmark",
      established: "1915 Glass-Roofed Arcade",
      address: "326 S. State St., Ann Arbor, MI 48109",
      desc: "Historic skylit glass shopping arcade connecting State Street and Maynard Street with independent boutiques.",
      lng: -83.7414,
      lat: 42.2783,
    },
    {
      id: "aa-9",
      name: "Ann Arbor Hands-On Museum",
      region: "Ann Arbor",
      category: "Interactive Museum",
      established: "1882 Historic Firehouse",
      address: "220 E. Ann St., Ann Arbor, MI 48104",
      desc: "Interactive science and discovery center housed in a landmark 1882 downtown firehouse.",
      lng: -83.7466,
      lat: 42.2815,
    },
    {
      id: "aa-10",
      name: "Matthaei Botanical Gardens",
      region: "Ann Arbor",
      category: "Botanical Garden",
      established: "Conservatory & Nature Trails",
      address: "1800 N. Dixboro Rd., Ann Arbor, MI 48105",
      desc: "Year-round tropical conservatory, bonsai collection, and miles of outdoor botanical gardens and trails.",
      lng: -83.6627,
      lat: 42.2997,
    },
    {
      id: "aa-11",
      name: "Gallup Park",
      region: "Ann Arbor",
      category: "Riverfront Park",
      established: "Huron River • Kayak Rentals",
      address: "3000 Fuller Rd., Ann Arbor, MI 48105",
      desc: "Ann Arbor's most popular riverside park with paved walking/biking paths, bridges, and canoe/kayak rentals.",
      lng: -83.6922,
      lat: 42.2728,
    },
  ],
};
````

---

## `my-react-app/frontend_map/src/data/wcc/index.js` (152 lines)

````javascript
import { WCC_SCHOOL } from "./school";

export const DATA = {
  academicBuildings: [],
  attractions: {
    byRegion: {
      "Nearby Ann Arbor": [
        {
          id: "wcc-attraction-matthaei",
          name: "Matthaei Botanical Gardens",
          region: "Nearby Ann Arbor",
          category: "Botanical Garden",
          established: "Conservatory & Nature Trails",
          address: "1800 N. Dixboro Rd., Ann Arbor, MI 48105",
          desc: "A botanical conservatory and outdoor gardens with nature trails. Check the gardens' website for current hours and visitor information.",
          lng: -83.6626843,
          lat: 42.298369,
          sourceUrl: "https://mbgna.umich.edu/",
        },
        {
          id: "wcc-attraction-gallup",
          name: "Gallup Park",
          region: "Nearby Ann Arbor",
          category: "Riverfront Park",
          established: "69-acre Huron River park",
          address: "3000 Fuller Rd., Ann Arbor, MI 48105",
          desc: "A popular Huron River park with walking and biking trails, pedestrian bridges, picnic areas, and canoe and kayak rentals. Check city updates for current trail access.",
          lng: -83.700089,
          lat: 42.27692,
          sourceUrl:
            "https://www.a2gov.org/parks-and-recreation/parks-and-places/gallup-park/",
        },
      ],
    },
    regions: [
      {
        id: "Nearby Ann Arbor",
        label: "Nearby Ann Arbor",
        heading: "NEARBY ANN ARBOR ATTRACTIONS",
        mapCenter: [-83.682, 42.281],
        mapZoom: 13,
        skipCampusFeatureLookup: true,
      },
    ],
  },
  buddyTips: [
    "WCC's main campus is at 4800 E. Huron River Drive in Ann Arbor.",
  ],
  defaultEventLocation: {
    name: "Washtenaw Community College",
    lng: WCC_SCHOOL.campuses[0].center[0],
    lat: WCC_SCHOOL.campuses[0].center[1],
  },
  eventImageFix: null,
  foodLocations: [
    {
      id: "wcc-food-java-spot",
      name: "Java Spot Coffee Shop",
      address: "Student Center, 4800 E. Huron River Dr, Ann Arbor, MI 48105",
      hours: "Check WCC Food Services for current hours",
      payment: "Check with the venue for current payment options",
      highlights:
        "Campus coffee shop in the Student Center. Check WCC Food Services for current service information.",
      tag: "Coffee Shop",
      lng: -83.6651406,
      lat: 42.263562,
      sourceUrl:
        "https://www.wccnet.edu/engage/know-campus/food-services/java-spot.php",
    },
    {
      id: "wcc-food-sc-spot-grill",
      name: "SC Spot Grill",
      address: "Student Center, 4800 E. Huron River Dr, Ann Arbor, MI 48105",
      hours: "Check WCC Food Services for current hours",
      payment: "Check with the venue for current payment options",
      highlights:
        "Campus grill in the Student Center. Check WCC Food Services for current service information.",
      tag: "Grill",
      lng: -83.6651406,
      lat: 42.263562,
      sourceUrl:
        "https://www.wccnet.edu/engage/know-campus/food-services/index.php",
    },
    {
      id: "wcc-food-spot-market",
      name: "The Spot Market",
      address: "Student Center, 4800 E. Huron River Dr, Ann Arbor, MI 48105",
      hours: "Check WCC Food Services for current hours",
      payment: "WCC student or employee ID required",
      highlights:
        "Convenience market on campus. Check WCC Food Services for current access and service information.",
      tag: "Market",
      lng: -83.6651406,
      lat: 42.263562,
      sourceUrl:
        "https://www.wccnet.edu/engage/know-campus/food-services/index.php",
    },
  ],
  initialFallClasses: [],
  locationAliases: [],
  locationQueryReplacements: [],
  pointsOfInterest: [
    {
      id: "wcc-poi-library",
      name: "WCC Library (Gunder Myran Building)",
      type: "Library & Study",
      hours: "Check WCC Library for current hours",
      contact: "734-973-3741",
      desc: "The WCC Library is on the first floor of the Gunder Myran Building.",
      lng: -83.6654404,
      lat: 42.2635016,
      sourceUrl: "https://www.wccnet.edu/library/",
    },
    {
      id: "wcc-poi-public-safety",
      name: "Public Safety",
      type: "Campus Safety",
      hours: "Staffed 24/7",
      contact: "734-973-3411",
      desc: "WCC Public Safety is located in the Student Center and is staffed around the clock.",
      lng: -83.6651406,
      lat: 42.263562,
      sourceUrl: "https://www.wccnet.edu/public-safety/index.php",
    },
    {
      id: "wcc-poi-health-fitness",
      name: "Health & Fitness Center",
      type: "Recreation & Fitness",
      hours: "Check WCC for current hours",
      contact: "WCC Health & Fitness Center",
      desc: "Campus fitness facility. Check WCC's room locator for building details and current access information.",
      lng: -83.6629593,
      lat: 42.2662893,
      sourceUrl: "https://www.wccnet.edu/visit/room-locator/hfc.php",
    },
    {
      id: "wcc-poi-morris-lawrence",
      name: "Morris J. Lawrence Building",
      type: "Campus Building",
      hours: "Building access varies",
      contact: "WCC room locator",
      desc: "Use WCC's room locator for building and room information.",
      lng: -83.662237,
      lat: 42.262379,
      sourceUrl: "https://www.wccnet.edu/visit/room-locator/ml.php",
    },
  ],
  parseRoomFloor: null,
  seedEvents: [],
  seedRequests: [],
  verifiedCoordinates: {},
};
````

---

## `my-react-app/frontend_map/src/data/wcc/school.js` (41 lines)

````javascript
export const WCC_SCHOOL = {
  id: "wcc",
  name: "Washtenaw Community College",
  shortName: "WCC",
  defaultCampusId: "main",
  publicDataCollections: {
    events: "events_wcc",
    eventRequests: "event_requests_wcc",
    chats: "campus_chats_wcc",
  },
  catalog: {
    indexUrl: "/data/wcc/catalog-index.json",
    manualEntry: true,
    resources: [
      {
        label: "Current class schedule",
        description:
          "Search WCC's public schedule for current course sections and meeting details.",
        url: "https://connect.wccnet.edu/academics/schedule/",
      },
      {
        label: "Annual course catalog",
        description:
          "Browse WCC's catalog for course descriptions and academic programs.",
        url: "https://catalog.wccnet.edu/current/",
      },
    ],
  },
  map: {
    type: "layers",
    featureLayers: [],
  },
  campuses: [
    {
      id: "main",
      name: "Main Campus",
      center: [-83.6654404, 42.2635016],
      zoom: 15.5,
    },
  ],
};
````

---
## `scripts/fetch-emu-classes.mjs` (512 lines)

````javascript
/**
 * EMU Banner SSB Class Catalog Sync Script (`npm run sync:classes`)
 *
 * Queries Eastern Michigan University's Ellucian Banner 9 StudentRegistrationSsb API,
 * normalizes course sections and meeting times, maps building codes against
 * `scripts/emu-buildings.json` to attach canonical names and campus coordinates,
 * and writes `catalog-index.json` + `classes-<term>.json` into `public/data/`.
 */
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, "..");

/** Public Ellucian Banner SSB base endpoint for EMU course search. */
const BANNER_BASE_URL =
  "https://bannerweb.oci.emich.edu/StudentRegistrationSsb/ssb";

/** Parses CLI flags (`--terms`, `--out`, `--buildings`, `--delay`, `--strict`). */
function parseArgs(argv) {
  const args = {
    terms: null,
    out: path.join(REPO_ROOT, "my-react-app", "frontend_map", "public", "data"),
    buildings: path.join(REPO_ROOT, "scripts", "emu-buildings.json"),
    delay: 350,
    strict: false,
  };

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--terms" && argv[i + 1]) {
      args.terms = argv[++i]
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean);
    } else if (arg === "--out" && argv[i + 1]) {
      args.out = path.resolve(argv[++i]);
    } else if (arg === "--buildings" && argv[i + 1]) {
      args.buildings = path.resolve(argv[++i]);
    } else if (arg === "--delay" && argv[i + 1]) {
      args.delay = Number(argv[++i]) || 350;
    } else if (arg === "--strict") {
      args.strict = true;
    }
  }
  return args;
}

/** Async delay helper used between paginated Banner SSB requests. */
function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/** Decodes HTML entities commonly returned in Banner course titles and building names. */
function decodeHtmlEntities(str) {
  if (typeof str !== "string") return str ?? "";
  return str
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&nbsp;/g, " ")
    .replace(/&#(\d+);/g, (_, code) => String.fromCharCode(Number(code)))
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) =>
      String.fromCharCode(parseInt(hex, 16))
    );
}

/** Converts 4-digit 24-hour Banner time strings ("1300") into 12-hour strings ("1:00 PM"). */
function format12HourTime(hhmm) {
  if (!hhmm || typeof hhmm !== "string" || hhmm.length < 3) return null;
  const padded = hhmm.padStart(4, "0");
  const hour24 = Number(padded.slice(0, 2));
  const minute = padded.slice(2, 4);
  if (Number.isNaN(hour24)) return null;
  const suffix = hour24 >= 12 ? "PM" : "AM";
  const hour12 = hour24 % 12 === 0 ? 12 : hour24 % 12;
  return `${hour12}:${minute} ${suffix}`;
}

/** Encodes Banner boolean weekday flags into compact `MTWRFSU` strings. */
function formatDays(mt) {
  if (!mt) return "";
  let days = "";
  if (mt.monday) days += "M";
  if (mt.tuesday) days += "T";
  if (mt.wednesday) days += "W";
  if (mt.thursday) days += "R";
  if (mt.friday) days += "F";
  if (mt.saturday) days += "S";
  if (mt.sunday) days += "U";
  return days;
}

/** Minimal in-memory cookie jar required because Banner SSB binds search state to session cookies. */
class CookieJar {
  constructor() {
    this.cookies = new Map();
  }

  capture(res) {
    const rawCookies =
      typeof res.headers.getSetCookie === "function"
        ? res.headers.getSetCookie()
        : res.headers.get("set-cookie")
        ? res.headers.get("set-cookie").split(/,(?=[^;]+?=)/)
        : [];

    for (const raw of rawCookies) {
      const firstPart = raw.split(";")[0]?.trim();
      if (!firstPart) continue;
      const eqIdx = firstPart.indexOf("=");
      if (eqIdx === -1) continue;
      const name = firstPart.slice(0, eqIdx).trim();
      const val = firstPart.slice(eqIdx + 1).trim();
      this.cookies.set(name, val);
    }
  }

  header() {
    return Array.from(this.cookies.entries())
      .map(([k, v]) => `${k}=${v}`)
      .join("; ");
  }
}

/** Performs an HTTP fetch with exponential backoff retries on 429/5xx/network errors. */
async function fetchWithRetry(url, options = {}, attempts = 3) {
  let lastErr;
  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    try {
      const res = await fetch(url, options);
      if (res.status === 429 || res.status >= 500) {
        throw new Error(`HTTP ${res.status} from ${url}`);
      }
      return res;
    } catch (err) {
      lastErr = err;
      if (attempt < attempts) {
        await sleep(500 * Math.pow(2, attempt - 1));
      }
    }
  }
  throw lastErr;
}

/** Fetches available academic terms from Banner SSB. */
async function fetchAvailableTerms() {
  const res = await fetchWithRetry(
    `${BANNER_BASE_URL}/classSearch/getTerms?offset=1&max=20`
  );
  if (!res.ok) {
    throw new Error(`Failed to fetch terms: HTTP ${res.status}`);
  }
  return res.json();
}

/** Initializes a Banner search session for `termCode` and pages through all course sections. */
async function fetchTermSections(termCode, delayMs) {
  const jar = new CookieJar();
  const baseHeaders = {
    "User-Agent": "EMU-CampusMap-CatalogSync/1.0",
  };

  const termRes = await fetchWithRetry(
    `${BANNER_BASE_URL}/term/search?mode=search`,
    {
      method: "POST",
      headers: {
        ...baseHeaders,
        "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8",
      },
      body: `term=${encodeURIComponent(termCode)}`,
    }
  );
  jar.capture(termRes);
  if (!termRes.ok) {
    throw new Error(`Term init failed for ${termCode}: HTTP ${termRes.status}`);
  }

  const pageMaxSize = 500;
  let pageOffset = 0;
  let totalCount = null;
  const allRows = [];

  while (true) {
    const url = `${BANNER_BASE_URL}/searchResults/searchResults?txt_term=${encodeURIComponent(
      termCode
    )}&pageOffset=${pageOffset}&pageMaxSize=${pageMaxSize}`;

    const res = await fetchWithRetry(url, {
      headers: {
        ...baseHeaders,
        Cookie: jar.header(),
      },
    });
    jar.capture(res);
    if (!res.ok) {
      throw new Error(
        `Search failed for ${termCode} offset ${pageOffset}: HTTP ${res.status}`
      );
    }

    const json = await res.json();
    if (totalCount === null) {
      totalCount = Number(json.totalCount ?? 0);
    }

    const rows = Array.isArray(json.data) ? json.data : [];
    allRows.push(...rows);

    if (rows.length === 0 || allRows.length >= totalCount) {
      break;
    }

    pageOffset += pageMaxSize;
    if (delayMs > 0) {
      await sleep(delayMs);
    }
  }

  return { totalCount: totalCount ?? allRows.length, rows: allRows };
}

/**
 * Transforms a raw Banner SSB section payload into the frontend's normalized schema,
 * resolving building codes against `buildingsMap` and tracking any unmapped codes.
 */
function normalizeSection(raw, buildingsMap, unmappedTracker) {
  const crn = String(raw.courseReferenceNumber || "").trim();
  const subject = String(raw.subject || "").trim();
  const courseNumber = String(raw.courseNumber || "").trim();
  const section = String(raw.sequenceNumber || "").trim();
  const title = decodeHtmlEntities(raw.courseTitle || "").trim();
  const campus = decodeHtmlEntities(raw.campusDescription || "").trim();
  const scheduleType = decodeHtmlEntities(
    raw.scheduleTypeDescription || ""
  ).trim();
  const primaryFaculty =
    Array.isArray(raw.faculty) && raw.faculty.length > 0
      ? decodeHtmlEntities(raw.faculty[0].displayName || "").trim()
      : "";

  const campusIndicatesOnline = /online/i.test(campus);
  const rawMeetings = Array.isArray(raw.meetingsFaculty)
    ? raw.meetingsFaculty
    : [];

  const meetings = [];

  for (const mf of rawMeetings) {
    const mt = mf?.meetingTime;
    if (!mt) continue;

    const buildingCode = mt.building ? String(mt.building).trim() : null;
    const buildingName = mt.buildingDescription
      ? decodeHtmlEntities(String(mt.buildingDescription).trim())
      : null;
    const room = mt.room ? String(mt.room).trim() : null;
    const days = formatDays(mt);
    const startTime = format12HourTime(mt.beginTime);
    const endTime = format12HourTime(mt.endTime);

    const mapped = buildingCode ? buildingsMap[buildingCode] : null;

    let locationType;
    if (
      buildingCode === "ONLINE" ||
      mapped?.locationType === "online" ||
      (!buildingCode && campusIndicatesOnline)
    ) {
      locationType = "online";
    } else if (!buildingCode || mapped?.locationType === "tba") {
      locationType = "tba";
    } else if (mapped) {
      locationType = mapped.locationType || "campus";
    } else {
      locationType = "unmapped";
      const key = buildingCode;
      if (!unmappedTracker.has(key)) {
        unmappedTracker.set(key, {
          code: buildingCode,
          description: buildingName || "",
          count: 0,
          sampleCampus: campus,
        });
      }
      unmappedTracker.get(key).count += 1;
    }

    const isOnline = locationType === "online";
    const isTba = locationType === "tba";

    let timeDisplay;
    if (startTime && endTime) {
      const range = `${startTime} - ${endTime}`;
      const base = days ? `${days} ${range}` : range;
      timeDisplay = isOnline ? `${base} (Online)` : base;
    } else if (isOnline) {
      timeDisplay = "Online (Asynchronous)";
    } else {
      timeDisplay = "TBA";
    }

    meetings.push({
      days,
      startTime,
      endTime,
      timeDisplay,
      buildingCode,
      buildingName,
      canonicalBuilding: mapped
        ? mapped.canonicalName
        : isOnline
        ? "Online"
        : isTba
        ? "TBA"
        : buildingName || buildingCode,
      room,
      locationType,
      isOnline,
      isTba,
      lng: typeof mapped?.lng === "number" ? mapped.lng : null,
      lat: typeof mapped?.lat === "number" ? mapped.lat : null,
    });
  }

  if (meetings.length === 0) {
    const isOnline = campusIndicatesOnline;
    meetings.push({
      days: "",
      startTime: null,
      endTime: null,
      timeDisplay: isOnline ? "Online (Asynchronous)" : "TBA",
      buildingCode: isOnline ? "ONLINE" : null,
      buildingName: isOnline ? "Online" : null,
      canonicalBuilding: isOnline ? "Online" : "TBA",
      room: null,
      locationType: isOnline ? "online" : "tba",
      isOnline,
      isTba: !isOnline,
      lng: null,
      lat: null,
    });
  }

  let locationType = "tba";
  if (meetings.some((m) => m.locationType === "campus")) {
    locationType = "campus";
  } else if (meetings.some((m) => m.locationType === "off-campus")) {
    locationType = "off-campus";
  } else if (meetings.some((m) => m.locationType === "unmapped")) {
    locationType = "unmapped";
  } else if (meetings.some((m) => m.locationType === "online")) {
    locationType = "online";
  }

  return {
    schoolId: "emu",
    crn,
    classId: `${subject} ${courseNumber}`.trim(),
    subject,
    courseNumber,
    section,
    title,
    campus,
    scheduleType,
    instructor: primaryFaculty,
    locationType,
    isOnline: locationType === "online",
    isTba: locationType === "tba",
    meetings,
  };
}

/** CLI orchestrator: loads building map, fetches target terms, writes JSON artifacts, and reports unmapped codes. */
async function main() {
  const args = parseArgs(process.argv.slice(2));
  const buildingsRaw = await fs.readFile(args.buildings, "utf8");
  const buildingsMap = JSON.parse(buildingsRaw);

  const availableTerms = await fetchAvailableTerms();
  let targetTerms;
  if (args.terms && args.terms.length > 0) {
    targetTerms = args.terms.map((code) => {
      const match = availableTerms.find((t) => t.code === code);
      return {
        code,
        description: match ? decodeHtmlEntities(match.description) : code,
      };
    });
  } else {
    targetTerms = availableTerms
      .filter((t) => /^2027(10|20|50)$/.test(t.code))
      .map((t) => ({
        code: t.code,
        description: decodeHtmlEntities(t.description),
      }))
      .sort((a, b) => a.code.localeCompare(b.code));
  }

  if (targetTerms.length === 0) {
    throw new Error("No matching terms found.");
  }

  await fs.mkdir(args.out, { recursive: true });

  const unmappedTracker = new Map();
  const indexTerms = [];
  const generatedAt = new Date().toISOString();

  for (const termObj of targetTerms) {
    console.log(`Fetching term ${termObj.code} (${termObj.description})...`);
    const { totalCount, rows } = await fetchTermSections(
      termObj.code,
      args.delay
    );

    const byCrn = new Map();
    for (const raw of rows) {
      const normalized = normalizeSection(raw, buildingsMap, unmappedTracker);
      if (normalized.crn && !byCrn.has(normalized.crn)) {
        byCrn.set(normalized.crn, normalized);
      }
    }

    const sections = Array.from(byCrn.values()).sort((a, b) => {
      return (
        a.subject.localeCompare(b.subject) ||
        a.courseNumber.localeCompare(b.courseNumber) ||
        a.section.localeCompare(b.section) ||
        a.crn.localeCompare(b.crn)
      );
    });

    const counts = {
      campus: 0,
      online: 0,
      tba: 0,
      "off-campus": 0,
      unmapped: 0,
    };
    for (const sec of sections) {
      counts[sec.locationType] = (counts[sec.locationType] || 0) + 1;
    }

    const fileName = `classes-${termObj.code}.json`;
    const filePath = path.join(args.out, fileName);
    await fs.writeFile(
      filePath,
      JSON.stringify({
        term: termObj.code,
        termDesc: termObj.description,
        generatedAt,
        totalSections: sections.length,
        apiTotalCount: totalCount,
        counts,
        sections,
      })
    );

    console.log(
      `  -> Saved ${sections.length}/${totalCount} sections to ${fileName} (campus=${counts.campus}, online=${counts.online}, tba=${counts.tba}, off-campus=${counts["off-campus"]}, unmapped=${counts.unmapped})`
    );

    indexTerms.push({
      term: termObj.code,
      termDesc: termObj.description,
      file: fileName,
      totalSections: sections.length,
      counts,
    });
  }

  const indexPath = path.join(args.out, "catalog-index.json");
  await fs.writeFile(
    indexPath,
    JSON.stringify(
      {
        academicYear: "2026-2027",
        generatedAt,
        terms: indexTerms,
      },
      null,
      2
    )
  );

  if (unmappedTracker.size > 0) {
    console.log("\nUnmapped building codes found:");
    for (const item of Array.from(unmappedTracker.values()).sort((a, b) =>
      a.code.localeCompare(b.code)
    )) {
      console.log(
        `  - ${item.code} | ${item.description} | count=${item.count} | sampleCampus=${item.sampleCampus}`
      );
    }
    if (args.strict) {
      process.exitCode = 1;
    }
  } else {
    console.log("\nAll building codes mapped (0 unmapped).");
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
````

---

## `scripts/emu-buildings.json` (36 lines)

````json
{
  "ALEXAN": { "canonicalName": "Alexander Music Building", "locationType": "campus", "lng": -83.6227, "lat": 42.2504 },
  "BOWEN": { "canonicalName": "Bowen Field House", "locationType": "campus", "lng": -83.6279, "lat": 42.2535 },
  "DC-1": { "canonicalName": "The Commons", "locationType": "campus", "lng": -83.6266, "lat": 42.2518 },
  "FORD": { "canonicalName": "Ford Hall", "locationType": "campus", "lng": -83.6203, "lat": 42.2484 },
  "HALLE": { "canonicalName": "Halle Library", "locationType": "campus", "lng": -83.6256, "lat": 42.2473 },
  "HILL": { "canonicalName": "Hill Hall", "locationType": "campus", "lng": -83.6251, "lat": 42.2530 },
  "HONORS": { "canonicalName": "Honors College", "locationType": "campus", "lng": -83.6208, "lat": 42.2448 },
  "MARK-J": { "canonicalName": "Mark Jefferson Science Complex", "locationType": "campus", "lng": -83.6263, "lat": 42.2481 },
  "MARKJ": { "canonicalName": "Mark Jefferson Science Complex", "locationType": "campus", "lng": -83.6263, "lat": 42.2481 },
  "MARSHL": { "canonicalName": "Marshall Building", "locationType": "campus", "lng": -83.6213, "lat": 42.2478 },
  "MCKENN": { "canonicalName": "McKenny Hall", "locationType": "campus", "lng": -83.6214, "lat": 42.2464 },
  "OWEN": { "canonicalName": "Owen Building", "locationType": "campus", "lng": -83.6163, "lat": 42.2414 },
  "PEASE": { "canonicalName": "Pease Auditorium", "locationType": "campus", "lng": -83.6197, "lat": 42.2465 },
  "PORTER": { "canonicalName": "Porter Building", "locationType": "campus", "lng": -83.6224, "lat": 42.2473 },
  "PRAY-H": { "canonicalName": "Pray-Harrold", "locationType": "campus", "lng": -83.6223, "lat": 42.2494 },
  "PSYCLN": { "canonicalName": "Psychology Clinic", "locationType": "campus", "lng": -83.6225, "lat": 42.2454 },
  "RACKHM": { "canonicalName": "Rackham Hall", "locationType": "campus", "lng": -83.6209, "lat": 42.2474 },
  "RECIM": { "canonicalName": "Rec/IM", "locationType": "campus", "lng": -83.6285, "lat": 42.2533 },
  "SHERZ": { "canonicalName": "Sherzer Hall", "locationType": "campus", "lng": -83.6252, "lat": 42.2496 },
  "SILL": { "canonicalName": "Sill Hall", "locationType": "campus", "lng": -83.6193, "lat": 42.2484 },
  "STRONG": { "canonicalName": "Strong Hall", "locationType": "campus", "lng": -83.6258, "lat": 42.2492 },
  "STURGH": { "canonicalName": "Judy Sturgis Hill Building", "locationType": "campus", "lng": -83.6205, "lat": 42.2491 },
  "WARNER": { "canonicalName": "Warner Building", "locationType": "campus", "lng": -83.6277, "lat": 42.2528 },
  "WINDGT": { "canonicalName": "Windgate Arts Complex", "locationType": "campus", "lng": -83.6186, "lat": 42.2477 },
  "ONLINE": { "canonicalName": "Online", "locationType": "online", "lng": null, "lat": null },
  "CHINA": { "canonicalName": "China (Study Abroad)", "locationType": "off-campus", "lng": null, "lat": null },
  "CRWDAV": { "canonicalName": "Crosswind Aviation", "locationType": "off-campus", "lng": null, "lat": null },
  "FISHLK": { "canonicalName": "Fish Lake", "locationType": "off-campus", "lng": null, "lat": null },
  "HVPRIS": { "canonicalName": "Huron Valley Women's Prison", "locationType": "off-campus", "lng": null, "lat": null },
  "OFFCMP": { "canonicalName": "Off Campus Location", "locationType": "off-campus", "lng": null, "lat": null },
  "SJMHOS": { "canonicalName": "St Joseph Mercy Hospital", "locationType": "off-campus", "lng": null, "lat": null },
  "SJMHSC": { "canonicalName": "St Joe Hosp Simulation Center", "locationType": "off-campus", "lng": null, "lat": null },
  "WISD": { "canonicalName": "Washtenaw Intermed Schools, AA", "locationType": "off-campus", "lng": null, "lat": null },
  "WRESA": { "canonicalName": "Wayne RESA, Wayne", "locationType": "off-campus", "lng": null, "lat": null }
}
````

---

## `scripts/fetch-wcc-classes.mjs` (604 lines)

````javascript
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, "..");
const SCHEDULE_URL =
  "https://experience.elluciancloud.com/wcc/page/001G000000iHn4kIAC/wcc/solution-section-catalog/browse-sections";

function parseArgs(argv) {
  const args = {
    term: "202701",
    out: path.join(
      REPO_ROOT,
      "my-react-app",
      "frontend_map",
      "public",
      "data",
      "wcc"
    ),
    delay: 250,
    step: 300,
  };

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--term" && argv[i + 1]) {
      args.term = argv[++i].trim();
    } else if (arg === "--out" && argv[i + 1]) {
      args.out = path.resolve(argv[++i]);
    } else if (arg === "--delay" && argv[i + 1]) {
      args.delay = Number(argv[++i]);
    } else if (arg === "--step" && argv[i + 1]) {
      args.step = Number(argv[++i]);
    } else if (arg === "--help") {
      console.log(
        "Usage: node scripts/fetch-wcc-classes.mjs [--term 202701] [--out path] [--delay 250] [--step 300]"
      );
      process.exit(0);
    } else {
      throw new Error(`Unknown or incomplete argument: ${arg}`);
    }
  }

  if (!/^\d{6}$/.test(args.term)) {
    throw new Error(`Invalid WCC term code: ${args.term}`);
  }
  if (!Number.isFinite(args.delay) || args.delay < 100) {
    throw new Error("--delay must be a number of at least 100 milliseconds.");
  }
  if (!Number.isFinite(args.step) || args.step < 100) {
    throw new Error("--step must be a number of at least 100 pixels.");
  }

  return args;
}

function splitListItems(value) {
  return String(value || "")
    .split(/\n+/)
    .map((item) => item.trim())
    .filter(Boolean);
}

export function normalizeDays(value) {
  const dayCodes = new Map([
    ["MON", "M"],
    ["MONDAY", "M"],
    ["TUE", "T"],
    ["TUES", "T"],
    ["TUESDAY", "T"],
    ["WED", "W"],
    ["WEDNESDAY", "W"],
    ["THU", "R"],
    ["THUR", "R"],
    ["THURS", "R"],
    ["THURSDAY", "R"],
    ["FRI", "F"],
    ["FRIDAY", "F"],
    ["SAT", "S"],
    ["SATURDAY", "S"],
    ["SUN", "U"],
    ["SUNDAY", "U"],
  ]);

  return String(value || "")
    .split(/[,;/\s]+/)
    .map((day) => dayCodes.get(day.trim().toUpperCase()))
    .filter(Boolean)
    .join("");
}

function normalizeTime(value) {
  const match = String(value || "")
    .trim()
    .match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (!match) return null;
  return `${Number(match[1])}:${match[2]} ${match[3].toUpperCase()}`;
}

export function parseTimeRange(value) {
  const match = String(value || "")
    .trim()
    .match(
      /^(\d{1,2}:\d{2}\s*[AP]M)\s*[-–]\s*(\d{1,2}:\d{2}\s*[AP]M)$/i
    );
  if (!match) return { startTime: null, endTime: null };
  return {
    startTime: normalizeTime(match[1]),
    endTime: normalizeTime(match[2]),
  };
}

function mergeConcurrentMeetings(meetings) {
  const grouped = new Map();

  for (const meeting of meetings) {
    const key = `${meeting.days}|${meeting.startTime || ""}|${meeting.endTime || ""}`;
    const existing = grouped.get(key);
    if (!existing) {
      grouped.set(key, { ...meeting });
      continue;
    }

    const labels = new Set(
      `${existing.canonicalBuilding} ${existing.room || ""}`
        .split(" / ")
        .concat(
          `${meeting.canonicalBuilding} ${meeting.room || ""}`.trim().split(" / ")
        )
        .map((label) => label.trim())
        .filter(Boolean)
    );
    const sameBuilding = existing.buildingCode === meeting.buildingCode;
    const rooms = new Set(
      [existing.room, meeting.room].filter(Boolean).flatMap((room) => room.split(" / "))
    );

    existing.canonicalBuilding = sameBuilding
      ? existing.canonicalBuilding
      : [...labels].join(" / ");
    existing.buildingCode = sameBuilding ? existing.buildingCode : null;
    existing.buildingName = existing.canonicalBuilding;
    existing.room = sameBuilding ? [...rooms].join(" / ") || null : null;
    existing.locationType =
      existing.locationType === meeting.locationType
        ? existing.locationType
        : "unmapped";
    existing.isOnline =
      existing.isOnline && meeting.isOnline && existing.locationType === "online";
    existing.isTba =
      existing.isTba && meeting.isTba && existing.locationType === "tba";
  }

  return [...grouped.values()];
}

function normalizeLocation(value) {
  const location = String(value || "").trim();
  if (!location || /^(-|tba|to be announced|n\/a)$/i.test(location)) {
    return {
      buildingCode: null,
      buildingName: "TBA",
      canonicalBuilding: "TBA",
      room: null,
      locationType: "tba",
      isOnline: false,
      isTba: true,
    };
  }

  if (/^(online|virtual classroom)$/i.test(location)) {
    return {
      buildingCode: "ONLINE",
      buildingName: "Online",
      canonicalBuilding: "Online",
      room: null,
      locationType: "online",
      isOnline: true,
      isTba: false,
    };
  }

  if (/^offcmp$/i.test(location)) {
    return {
      buildingCode: "OFFCMP",
      buildingName: "Off-Campus",
      canonicalBuilding: "Off-Campus",
      room: null,
      locationType: "off-campus",
      isOnline: false,
      isTba: false,
    };
  }

  const roomMatch = location.match(/^(\S+)\s+(.+)$/);
  const buildingCode = roomMatch ? roomMatch[1] : location;
  const room = roomMatch ? roomMatch[2] : null;
  return {
    buildingCode,
    buildingName: buildingCode,
    canonicalBuilding: buildingCode,
    room,
    locationType: "unmapped",
    isOnline: false,
    isTba: false,
  };
}

function titleCase(value) {
  const normalized = String(value || "Unknown").trim().toLowerCase();
  return normalized.charAt(0).toUpperCase() + normalized.slice(1);
}

export function normalizeRow(course, row) {
  const lines = splitListItems(row.text);
  const crnIndex = lines.findIndex((line) => /^\d{5,6}$/.test(line));
  if (crnIndex < 2) {
    throw new Error(`Could not identify section CRN in "${row.text}"`);
  }

  const heading = String(course.heading || "").trim();
  const creditMatch = heading.match(/\((\d+(?:\.\d+)?)\s+credits?\)$/i);
  const headingWithoutCredits = heading.replace(
    /\s*\(\d+(?:\.\d+)?\s+credits?\)$/i,
    ""
  );
  const colonIndex = headingWithoutCredits.indexOf(":");
  if (colonIndex < 1) {
    throw new Error(`Could not identify course code in "${heading}"`);
  }

  const classId = headingWithoutCredits.slice(0, colonIndex).trim();
  const title = headingWithoutCredits.slice(colonIndex + 1).trim();
  const [subject, ...courseNumberParts] = classId.split(/\s+/);
  const courseNumber = courseNumberParts.join(" ");
  if (!subject || !courseNumber || !title) {
    throw new Error(`Incomplete course heading: "${heading}"`);
  }

  const status = titleCase(lines[crnIndex - 2]);
  const section = lines[crnIndex - 1];
  const crn = lines[crnIndex];
  const rawDays = splitListItems(row.days);
  const rawTimes = splitListItems(row.times);
  const rawLocations = splitListItems(row.locations);
  const instructors = splitListItems(row.instructors).filter(
    (name) => name !== "↳"
  );
  const meetingCount = Math.max(
    rawDays.length,
    rawTimes.length,
    rawLocations.length,
    1
  );
  const meetings = [];

  for (let index = 0; index < meetingCount; index += 1) {
    const dayValue = rawDays[index] || (rawDays.length === 1 ? rawDays[0] : "");
    const timeValue =
      rawTimes[index] || (rawTimes.length === 1 ? rawTimes[0] : "");
    const locationValue =
      rawLocations[index] ||
      (rawLocations.length === 1 ? rawLocations[0] : "TBA");
    const days = normalizeDays(dayValue);
    const { startTime, endTime } = parseTimeRange(timeValue);
    const location = normalizeLocation(locationValue);
    let timeDisplay = "TBA";
    if (startTime && endTime) {
      timeDisplay = `${days ? `${days} ` : ""}${startTime} - ${endTime}`;
      if (location.isOnline) timeDisplay += " (Online)";
    } else if (location.isOnline) {
      timeDisplay = "Online (Asynchronous)";
    }

    meetings.push({
      days,
      startTime,
      endTime,
      timeDisplay,
      ...location,
      lng: null,
      lat: null,
    });
  }

  const normalizedMeetings = mergeConcurrentMeetings(meetings);
  const locationType = normalizedMeetings.some(
    (meeting) => meeting.locationType === "unmapped"
  )
    ? "unmapped"
    : normalizedMeetings.every((meeting) => meeting.locationType === "online")
      ? "online"
      : normalizedMeetings.every((meeting) => meeting.locationType === "tba")
        ? "tba"
        : normalizedMeetings.every(
              (meeting) => meeting.locationType === "off-campus"
            )
          ? "off-campus"
          : "unmapped";

  return {
    schoolId: "wcc",
    crn,
    classId,
    subject,
    courseNumber,
    section,
    title,
    credits: creditMatch ? Number(creditMatch[1]) : null,
    campus: "WCC",
    scheduleType: "",
    instructor: instructors.join(", "),
    status,
    weeks: lines[crnIndex + 1] || "",
    dates: lines[crnIndex + 2] || "",
    courseUrl: course.url || "",
    locationType,
    isOnline: locationType === "online",
    isTba: locationType === "tba",
    meetings: normalizedMeetings,
  };
}

export function readPageCount(text) {
  const match = String(text || "").match(
    /(?:Showing\s+)?(\d+)(?:\s+of\s+(\d+))?\s+sections/i
  );
  if (!match) {
    throw new Error(`Could not read the section count from "${text}"`);
  }
  const shownCount = Number(match[1]);
  const totalCount = Number(match[2] || match[1]);
  if (shownCount !== totalCount) {
    throw new Error(
      `The schedule is filtered (${shownCount} of ${totalCount} sections). Clear filters before syncing.`
    );
  }
  return totalCount;
}

async function getCountText(page) {
  const texts = await page.locator("p").evaluateAll((paragraphs) =>
    paragraphs.map((paragraph) => paragraph.innerText.trim())
  );
  return texts.find((text) => /\d+\s+sections/i.test(text)) || "";
}

async function getScrollState(page) {
  return page.locator("div").evaluateAll((nodes) => {
    const element = nodes.find(
      (node) =>
        getComputedStyle(node).overflowY === "auto" &&
        node.scrollHeight > node.clientHeight * 5
    );
    if (!element) return null;
    return {
      height: element.scrollHeight,
      clientHeight: element.clientHeight,
      max: element.scrollHeight - element.clientHeight,
    };
  });
}

async function scrollPage(page, top) {
  return page.locator("div").evaluateAll((nodes, scrollTop) => {
    const element = nodes.find(
      (node) =>
        getComputedStyle(node).overflowY === "auto" &&
        node.scrollHeight > node.clientHeight * 5
    );
    if (!element) return false;
    element.scrollTop = scrollTop;
    element.dispatchEvent(new Event("scroll", { bubbles: true }));
    return true;
  }, top);
}

async function captureVisibleSections(page, sections) {
  const cards = await page.locator(".course").evaluateAll((nodes) =>
    nodes.map((card) => ({
      heading: card.querySelector("h3")?.innerText || "",
      url: card.querySelector("h3 a")?.href || "",
      rows: [...card.querySelectorAll('[class*="SectionTable-tableRowContent"]')].map(
        (row) => ({
          text: row.innerText,
          days: row.querySelector('[aria-label="Meeting Days"]')?.innerText || "",
          times: row.querySelector('[aria-label="Meeting Times"]')?.innerText || "",
          instructors:
            row.querySelector('[aria-label="Section Instructors"]')?.innerText || "",
          locations:
            row.querySelector('[aria-label="Section Locations"]')?.innerText || "",
        })
      ),
    }))
  );

  for (const card of cards) {
    if (!card.heading) continue;
    for (const row of card.rows) {
      const section = normalizeRow(card, row);
      const existing = sections.get(section.crn);
      if (existing && JSON.stringify(existing) !== JSON.stringify(section)) {
        throw new Error(`Conflicting schedule rows found for CRN ${section.crn}`);
      }
      sections.set(section.crn, section);
    }
  }
}

function compareSections(a, b) {
  return (
    a.subject.localeCompare(b.subject) ||
    a.courseNumber.localeCompare(b.courseNumber) ||
    a.section.localeCompare(b.section) ||
    a.crn.localeCompare(b.crn)
  );
}

function getCounts(sections) {
  const locations = {
    campus: 0,
    online: 0,
    tba: 0,
    "off-campus": 0,
    unmapped: 0,
  };
  const statuses = {};

  for (const section of sections) {
    locations[section.locationType] += 1;
    statuses[section.status] = (statuses[section.status] || 0) + 1;
  }

  return { locations, statuses };
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const browser = await chromium.launch({ headless: true });

  try {
    const page = await browser.newPage();
    page.setDefaultTimeout(30_000);
    const url = `${SCHEDULE_URL}/${args.term}`;
    console.log(`Opening public WCC schedule for term ${args.term}...`);
    await page.goto(url, { waitUntil: "domcontentloaded", timeout: 60_000 });
    await page.getByRole("heading", { name: "Course Schedule" }).waitFor();
    await page.locator(".course").first().waitFor();
    await page.waitForFunction(
      () =>
        [...document.querySelectorAll("p")].some((paragraph) =>
          /\d+\s+sections/i.test(paragraph.innerText)
        ),
      null,
      { timeout: 30_000 }
    );

    const countText = await getCountText(page);
    const expectedCount = readPageCount(countText);
    const termHeading = page.getByRole("heading", {
      level: 2,
      name: new RegExp(`\\b${args.term.slice(0, 4)}\\b`),
    });
    await termHeading.waitFor();
    const termDesc = (await termHeading.first().innerText()).trim();
    if (!/\b(winter|spring|summer|fall)\b/i.test(termDesc)) {
      throw new Error(
        `Could not identify the display name for WCC term ${args.term}.`
      );
    }
    console.log(
      `The public ${termDesc} schedule reports ${expectedCount} unfiltered sections.`
    );
    const sections = new Map();
    let state = await getScrollState(page);
    if (!state) {
      throw new Error("Could not locate the public schedule's scrollable list.");
    }

    await scrollPage(page, 0);
    await page.waitForTimeout(args.delay);
    let target = 0;
    let iterations = 0;
    let stableBottomChecks = 0;
    const maxIterations = expectedCount * 3 + 100;

    while (iterations < maxIterations) {
      if (!(await scrollPage(page, target))) {
        throw new Error("The public schedule scroll container disappeared.");
      }
      await page.waitForTimeout(args.delay);
      await captureVisibleSections(page, sections);
      state = await getScrollState(page);
      if (!state) {
        throw new Error("Could not read the public schedule scroll position.");
      }

      if (target >= state.max) {
        await page.waitForTimeout(args.delay);
        await captureVisibleSections(page, sections);
        const bottomState = await getScrollState(page);
        if (!bottomState) {
          throw new Error("Could not verify the end of the schedule list.");
        }
        if (bottomState.max > state.max) {
          target = state.max;
          stableBottomChecks = 0;
        } else if (stableBottomChecks >= 1) {
          break;
        } else {
          target = bottomState.max;
          stableBottomChecks += 1;
        }
      } else {
        target = Math.min(target + args.step, state.max);
        stableBottomChecks = 0;
      }

      iterations += 1;
      if (iterations % 100 === 0) {
        console.log(
          `Scrolled ${iterations} times; captured ${sections.size}/${expectedCount} sections.`
        );
      }
    }

    if (iterations >= maxIterations) {
      throw new Error("Reached the scroll safety limit before finishing the list.");
    }

    const finalCountText = await getCountText(page);
    const finalExpectedCount = readPageCount(finalCountText);
    if (finalExpectedCount !== expectedCount) {
      throw new Error("The schedule's reported count changed while it was being read.");
    }
    if (sections.size !== expectedCount) {
      throw new Error(
        `Parsed ${sections.size} unique sections, but the public schedule reports ${expectedCount}; no catalog files were written.`
      );
    }

    const sortedSections = [...sections.values()].sort(compareSections);
    const counts = getCounts(sortedSections);
    const generatedAt = new Date().toISOString();
    const fileName = `classes-${args.term}.json`;
    const index = {
      academicYear:
        args.term.slice(4, 6) === "01"
          ? `${Number(args.term.slice(0, 4)) - 1}-${args.term.slice(0, 4)}`
          : `${args.term.slice(0, 4)}-${Number(args.term.slice(0, 4)) + 1}`,
      generatedAt,
      sourceUrl: url,
      sourceSectionCount: expectedCount,
      terms: [
        {
          term: args.term,
          termDesc,
          file: fileName,
          totalSections: sortedSections.length,
          counts: counts.locations,
          statusCounts: counts.statuses,
        },
      ],
    };
    const data = {
      term: args.term,
      termDesc,
      generatedAt,
      sourceUrl: url,
      totalSections: sortedSections.length,
      counts: counts.locations,
      statusCounts: counts.statuses,
      sections: sortedSections,
    };

    await fs.mkdir(args.out, { recursive: true });
    await fs.writeFile(
      path.join(args.out, fileName),
      JSON.stringify(data)
    );
    await fs.writeFile(
      path.join(args.out, "catalog-index.json"),
      JSON.stringify(index, null, 2)
    );
    console.log(
      `Saved ${sortedSections.length} sections to ${path.join(args.out, fileName)}.`
    );
    console.log(
      `Status counts: ${JSON.stringify(counts.statuses)}; location counts: ${JSON.stringify(counts.locations)}.`
    );
  } finally {
    await browser.close();
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
  });
}
````

---

## `scripts/fetch-wcc-classes.test.mjs` (77 lines)

````javascript
import assert from "node:assert/strict";
import test from "node:test";
import {
  normalizeDays,
  normalizeRow,
  readPageCount,
  parseTimeRange,
} from "./fetch-wcc-classes.mjs";

test("normalizes WCC day and time labels for the class schedule", () => {
  assert.equal(normalizeDays("Tue, Thu"), "TR");
  assert.deepEqual(parseTimeRange("8:00am - 11:55am"), {
    startTime: "8:00 AM",
    endTime: "11:55 AM",
  });
});

test("requires an unfiltered section count before syncing", () => {
  assert.equal(readPageCount("1433 sections"), 1433);
  assert.throws(
    () => readPageCount("Showing 78 of 1433 sections"),
    /schedule is filtered/
  );
});

test("merges concurrent room listings and preserves enrollment status", () => {
  const section = normalizeRow(
    {
      heading: "WAF 232: Semi-Automatic Welding Processes (4 credits)",
      url: "https://catalog.wccnet.edu/current/courses/waf-232.php",
    },
    {
      text: "Waitlist\n03\n13463\n15 Weeks\nJan 11 - May 3",
      days: "Mon, Wed\nMon, Wed",
      times: "8:00am - 11:55am\n8:00am - 11:55am",
      instructors: "Glenn Kay\n↳",
      locations: "OE 127\nOE 137",
    }
  );

  assert.equal(section.status, "Waitlist");
  assert.equal(section.classId, "WAF 232");
  assert.equal(section.credits, 4);
  assert.equal(section.meetings.length, 1);
  assert.equal(section.meetings[0].days, "MW");
  assert.equal(section.meetings[0].room, "127 / 137");
});

test("recognizes asynchronous online sections", () => {
  const section = normalizeRow(
    { heading: "ANT 201: Cultural Anthropology (3 credits)" },
    {
      text: "Open\nD01\n14597\n15 Weeks\nJan 11 - May 3",
      days: "-",
      times: "-",
      locations: "Online",
    }
  );

  assert.equal(section.isOnline, true);
  assert.equal(section.meetings[0].timeDisplay, "Online (Asynchronous)");
});

test("marks WCC OFFCMP placements as off campus", () => {
  const section = normalizeRow(
    { heading: "ECD 132: Child Development Practicum I (1 credit)" },
    {
      text: "Permission\n01\n15536\n15 Weeks\nJan 11 - May 3",
      days: "-",
      times: "-",
      locations: "OFFCMP",
    }
  );

  assert.equal(section.locationType, "off-campus");
  assert.equal(section.meetings[0].canonicalBuilding, "Off-Campus");
});
````

---
## `my-react-app/frontend_map/public/data/catalog-index.json` (32 lines)

````json
{
  "academicYear": "2026-2027",
  "generatedAt": "2026-11-27T05:53:07.221Z",
  "terms": [
    {
      "term": "202710",
      "termDesc": "Fall 2026",
      "file": "classes-202710.json",
      "totalSections": 3174,
      "counts": {
        "campus": 1664,
        "online": 671,
        "tba": 811,
        "off-campus": 28,
        "unmapped": 0
      }
    },
    {
      "term": "202720",
      "termDesc": "Winter 2027",
      "file": "classes-202720.json",
      "totalSections": 3106,
      "counts": {
        "campus": 1275,
        "online": 689,
        "tba": 1111,
        "off-campus": 31,
        "unmapped": 0
      }
    }
  ]
}
````

---

## `my-react-app/frontend_map/public/data/wcc/catalog-index.json` (27 lines)

````json
{
  "academicYear": "2026-2027",
  "generatedAt": "2026-12-03T18:59:14.714Z",
  "sourceUrl": "https://experience.elluciancloud.com/wcc/page/001G000000iHn4kIAC/wcc/solution-section-catalog/browse-sections/202701",
  "sourceSectionCount": 1434,
  "terms": [
    {
      "term": "202701",
      "termDesc": "Winter 2027",
      "file": "classes-202701.json",
      "totalSections": 1434,
      "counts": {
        "campus": 0,
        "online": 570,
        "tba": 0,
        "off-campus": 10,
        "unmapped": 854
      },
      "statusCounts": {
        "Open": 844,
        "Waitlist": 485,
        "Closed": 79,
        "Permission": 26
      }
    }
  ]
}
````

---
## Generated EMU Course Catalog JSON Datasets (`classes-202710.json` & `classes-202720.json`)

These two files are single-line generated Banner SSB catalog dumps produced by `scripts/fetch-emu-classes.mjs`. Their top-level metadata and representative section entries are included below in lieu of multi-megabyte minified arrays.

````json
{
  "classes-202710.json": {
    "term": "202710",
    "termDesc": "Fall 2026",
    "generatedAt": "2026-11-27T05:53:07.221Z",
    "totalSections": 3174,
    "apiTotalCount": 3174,
    "counts": {
      "campus": 1664,
      "online": 671,
      "tba": 811,
      "off-campus": 28,
      "unmapped": 0
    },
    "sampleSection": {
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
    }
  },
  "classes-202720.json": {
    "term": "202720",
    "termDesc": "Winter 2027",
    "generatedAt": "2026-11-27T05:53:07.221Z",
    "totalSections": 3106,
    "apiTotalCount": 3106,
    "counts": {
      "campus": 1275,
      "online": 689,
      "tba": 1111,
      "off-campus": 31,
      "unmapped": 0
    },
    "sampleSection": {
      "crn": "22703",
      "classId": "ABSN 551",
      "subject": "ABSN",
      "courseNumber": "551",
      "section": "0",
      "title": "Appl Music Bassoon",
      "campus": "Main Campus Crse#500-699",
      "scheduleType": "Applied Music",
      "instructor": "Sommer, Cornelia",
      "locationType": "tba",
      "isOnline": false,
      "isTba": true,
      "meetings": [
        {
          "days": "",
          "startTime": null,
          "endTime": null,
          "timeDisplay": "TBA",
          "buildingCode": null,
          "buildingName": null,
          "canonicalBuilding": "TBA",
          "room": null,
          "locationType": "tba",
          "isOnline": false,
          "isTba": true,
          "lng": null,
          "lat": null
        }
      ]
    }
  }
}
````

---

## Generated WCC Course Catalog JSON Dataset (`public/data/wcc/classes-202701.json`)

This file is a single-line generated Ellucian Experience catalog dump produced by `scripts/fetch-wcc-classes.mjs`. Its top-level metadata and representative section entries are included below in lieu of the full array.

````json
{
  "wcc/classes-202701.json": {
    "term": "202701",
    "termDesc": "Winter 2027",
    "generatedAt": "2026-12-03T18:59:14.714Z",
    "sourceUrl": "https://experience.elluciancloud.com/wcc/page/001G000000iHn4kIAC/wcc/solution-section-catalog/browse-sections/202701",
    "totalSections": 1434,
    "counts": {
      "campus": 0,
      "online": 570,
      "tba": 0,
      "off-campus": 10,
      "unmapped": 854
    },
    "statusCounts": {
      "Open": 844,
      "Waitlist": 485,
      "Closed": 79,
      "Permission": 26
    },
    "sampleSections": [
      {
        "schoolId": "wcc",
        "crn": "12855",
        "classId": "ACC 110",
        "subject": "ACC",
        "courseNumber": "110",
        "section": "D01",
        "title": "Payroll Accounting",
        "credits": 2,
        "campus": "WCC",
        "scheduleType": "",
        "instructor": "Stephanie Sullivan",
        "status": "Open",
        "weeks": "15 Weeks",
        "dates": "Jan 11 - May 3",
        "courseUrl": "https://catalog.wccnet.edu/current/courses/acc-110.php",
        "locationType": "online",
        "isOnline": true,
        "isTba": false,
        "meetings": [
          {
            "days": "",
            "startTime": null,
            "endTime": null,
            "timeDisplay": "Online (Asynchronous)",
            "buildingCode": "ONLINE",
            "buildingName": "Online",
            "canonicalBuilding": "Online",
            "room": null,
            "locationType": "online",
            "isOnline": true,
            "isTba": false,
            "lng": null,
            "lat": null
          }
        ]
      },
      {
        "schoolId": "wcc",
        "crn": "16095",
        "classId": "ACC 111",
        "subject": "ACC",
        "courseNumber": "111",
        "section": "01",
        "title": "Principles of Financial Accounting",
        "credits": 3,
        "campus": "WCC",
        "scheduleType": "",
        "instructor": "Winnie Ky",
        "status": "Open",
        "weeks": "15 Weeks",
        "dates": "Jan 12 - Apr 29",
        "courseUrl": "https://catalog.wccnet.edu/current/courses/acc-111.php",
        "locationType": "unmapped",
        "isOnline": false,
        "isTba": false,
        "meetings": [
          {
            "days": "TR",
            "startTime": "11:00 AM",
            "endTime": "12:25 PM",
            "timeDisplay": "TR 11:00 AM - 12:25 PM",
            "buildingCode": "BE",
            "buildingName": "BE",
            "canonicalBuilding": "BE",
            "room": "280",
            "locationType": "unmapped",
            "isOnline": false,
            "isTba": false,
            "lng": null,
            "lat": null
          }
        ]
      }
    ]
  }
}
````
