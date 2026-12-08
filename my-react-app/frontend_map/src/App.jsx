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
