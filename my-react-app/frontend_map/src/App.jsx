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
import { ATTRACTION_REGIONS, ATTRACTIONS_BY_REGION } from "./data/attractions";
import "./App.css";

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
const appId = "emu-campus-portal";

const CAMPUS_VIEWS = {
  "Eastern Michigan University": { center: [-83.6255, 42.2498], zoom: 15.5 },
  "Main Campus": { center: [-83.6248, 42.2495], zoom: 16.5 },
  "West Campus": { center: [-83.6465, 42.2548], zoom: 16.5 },
};

const VERIFIED_EMU_COORDS = {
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

const SEED_EVENTS = [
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

const SEED_REQUESTS = [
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

const EMU_FOOD_LOCATIONS = [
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

const EMU_ACADEMIC_BUILDINGS = [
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

const EMU_POIS = [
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

const NAV_TABS = [
  { id: "Events", label: "Events" },
  { id: "Food", label: "Food" },
  { id: "Classes", label: "Classes" },
  { id: "Attractions", label: "Attractions" },
  { id: "POIs", label: "POIs" },
  { id: "Chats", label: "Chats" },
];

const DEFAULT_CATALOG_TERMS = [
  { term: "202710", termDesc: "Fall 2026" },
  { term: "202720", termDesc: "Winter 2027" },
];
const DEFAULT_TERM_CODE = "202710";
const INITIAL_FALL_CLASSES = [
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

function normalizeSchedulesByTerm(data, fallbackSchedules) {
  const base = { "202710": [], "202720": [] };
  if (
    data?.savedSchedulesByTerm &&
    typeof data.savedSchedulesByTerm === "object" &&
    !Array.isArray(data.savedSchedulesByTerm)
  ) {
    for (const [termKey, list] of Object.entries(data.savedSchedulesByTerm)) {
      if (Array.isArray(list)) {
        base[termKey] = list.map((cls) => ({
          ...cls,
          term: cls.term || termKey,
        }));
      }
    }
    return base;
  }
  if (Array.isArray(data?.savedClasses)) {
    for (const cls of data.savedClasses) {
      const termKey = cls.term || DEFAULT_TERM_CODE;
      if (!Array.isArray(base[termKey])) {
        base[termKey] = [];
      }
      base[termKey].push({ ...cls, term: termKey });
    }
    return base;
  }
  return fallbackSchedules || { "202710": INITIAL_FALL_CLASSES, "202720": [] };
}

function flattenSchedulesByTerm(schedulesByTerm) {
  return Object.entries(schedulesByTerm || {}).flatMap(([termKey, list]) =>
    Array.isArray(list) ? list.map((c) => ({ ...c, term: c.term || termKey })) : []
  );
}

export default function App() {
  const [activeTab, setActiveTab] = useState("Events");
  const [selectedCampus, setSelectedCampus] = useState("Eastern Michigan University");
  const [attractionRegion, setAttractionRegion] = useState("Campus");
  const [selectedAttractionId, setSelectedAttractionId] = useState(null);
  const [mapReady, setMapReady] = useState(false);
  const [blinkMarkerPos, setBlinkMarkerPos] = useState(null);

  const [user, setUser] = useState(null);
  const [authReady, setAuthReady] = useState(false);
  const [studentProfile, setStudentProfile] = useState({
    displayName: "Eagle Student",
    major: "Undecided",
    level: 5,
    xp: 65,
    attendingEventIds: [],
    claimedXpEventIds: [],
    savedSchedulesByTerm: {
      "202710": INITIAL_FALL_CLASSES,
      "202720": [],
    },
    savedClasses: INITIAL_FALL_CLASSES,
  });

  const [events, setEvents] = useState(() =>
    SEED_EVENTS.map((e) => ({ id: e.seedId, ...e }))
  );
  const [requests, setRequests] = useState(() =>
    SEED_REQUESTS.map((r) => ({ id: r.seedId, ...r }))
  );
  const [chatMessages, setChatMessages] = useState([]);

  const [selectedEventModal, setSelectedEventModal] = useState(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [toastMessage, setToastMessage] = useState(null);

  const [buddyText, setBuddyText] = useState(
    'Swoop here! Click an event, explore campus tabs, or hit "ATTENDING!!!" to gain XP!'
  );
  const [voiceEnabled, setVoiceEnabled] = useState(false);
  const [meteorites, setMeteorites] = useState([]);
  const [isDestroying, setIsDestroying] = useState(false);

  const [newEventForm, setNewEventForm] = useState({
    title: "",
    time: "2026-11-25T17:00",
    badge: "Social",
    location: "EMU Student Center",
    lng: -83.6273,
    lat: 42.2507,
    image:
      "https://images.unsplash.com/photo-1523580494863-6f3031224c94?auto=format&fit=crop&w=600&q=80",
    desc: "",
  });

  const [newClassForm, setNewClassForm] = useState({
    course: "",
    building: "Pray-Harrold",
    room: "",
    time: "TR 11:00 AM",
  });

  const [catalogIndex, setCatalogIndex] = useState(null);
  const [selectedCatalogTerm, setSelectedCatalogTerm] = useState("202710");
  const [showClassRoutes, setShowClassRoutes] = useState(false);
  const [catalogByTerm, setCatalogByTerm] = useState({});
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

  const mapContainerRef = useRef(null);
  const webMapRef = useRef(null);
  const mapViewRef = useRef(null);
  const esriModulesRef = useRef(null);
  const attractionsLayerRef = useRef(null);
  const blinkTargetRef = useRef(null);
  const blinkTimeoutRef = useRef(null);
  const blinkSeqRef = useRef(0);
  const syncBlinkPositionRef = useRef(null);
  const mapWatchHandlesRef = useRef([]);
  const hasSeededRef = useRef(false);
  const chatEndRef = useRef(null);
  const classSeqRef = useRef(0);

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
          "esri/Graphic",
          "esri/geometry/Point",
        ],
        (WebMap, MapView, GraphicsLayer, Graphic, Point) => {
          if (!mapContainerRef.current || mapViewRef.current) return;

          esriModulesRef.current = { GraphicsLayer, Graphic, Point };

          const webMap = new WebMap({
            portalItem: { id: "bf9349e436fd4cdca9f01a2b94390f81" },
          });

          const attractionsLayer = new GraphicsLayer({ id: "attractions-layer" });
          attractionsLayerRef.current = attractionsLayer;

          webMap.when(() => {
            if (!webMap.layers.includes(attractionsLayer)) {
              webMap.add(attractionsLayer);
            }
            webMap.allLayers.forEach((layer) => {
              if (layer.type === "feature") {
                layer.when(() => {
                  const nameField = (layer.fields || []).find(
                    (f) =>
                      f.type === "string" &&
                      !/globalid|shape|objectid/i.test(f.name)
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
          });

          const view = new MapView({
            container: mapContainerRef.current,
            map: webMap,
            center: CAMPUS_VIEWS["Eastern Michigan University"].center,
            zoom: CAMPUS_VIEWS["Eastern Michigan University"].zoom,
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
            const popupHandle = view.popup?.watch("visible", (isVisible, wasVisible) => {
              if (wasVisible && !isVisible) {
                blinkTargetRef.current = null;
                setBlinkMarkerPos(null);
              }
            });
            const clickHandle = view.on("click", async (event) => {
              if (!attractionsLayerRef.current) return;
              try {
                const hit = await view.hitTest(event, { include: attractionsLayerRef.current });
                const matched = hit.results?.find(
                  (r) => r.graphic?.attributes?.attractionId
                );
                if (matched) {
                  const { attractionId, attractionName } = matched.graphic.attributes;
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
              popupHandle,
              clickHandle,
            ].filter(Boolean);
            setMapReady(true);
          });

          webMapRef.current = webMap;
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

  useEffect(() => {
    if (!mapReady || !attractionsLayerRef.current || !esriModulesRef.current) return;
    const layer = attractionsLayerRef.current;
    const { Graphic, Point } = esriModulesRef.current;
    layer.removeAll();

    if (activeTab !== "Attractions") return;

    const list = ATTRACTIONS_BY_REGION[attractionRegion] || [];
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
  }, [activeTab, attractionRegion, selectedAttractionId, mapReady]);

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
            const normalizedSchedules = normalizeSchedulesByTerm(
              data,
              prev.savedSchedulesByTerm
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
              savedSchedulesByTerm: normalizedSchedules,
              savedClasses: flattenSchedulesByTerm(normalizedSchedules),
            };
          });
        } else {
          const initialSchedules = {
            "202710": INITIAL_FALL_CLASSES,
            "202720": [],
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
            savedSchedulesByTerm: initialSchedules,
            savedClasses: INITIAL_FALL_CLASSES,
          };
          await setDoc(profileDocRef, initialProfile, { merge: true });
        }
      },
      (error) => console.error("Profile listener error:", error)
    );

    const eventsColRef = collection(db, "artifacts", appId, "public", "data", "events");
    const unsubEvents = onSnapshot(
      eventsColRef,
      async (snapshot) => {
        if (snapshot.empty && !hasSeededRef.current) {
          hasSeededRef.current = true;
          for (const item of SEED_EVENTS) {
            await setDoc(
              doc(db, "artifacts", appId, "public", "data", "events", item.seedId),
              { ...item, createdAt: Date.now() }
            );
          }
          for (const reqItem of SEED_REQUESTS) {
            await setDoc(
              doc(
                db,
                "artifacts",
                appId,
                "public",
                "data",
                "event_requests",
                reqItem.seedId
              ),
              { ...reqItem, createdAt: Date.now() }
            );
          }
          return;
        }
        const fixedRynearsonImg =
          "https://upload.wikimedia.org/wikipedia/commons/thumb/4/41/WaltDrone4_081524.jpg/960px-WaltDrone4_081524.jpg";
        const loadedEvents = snapshot.docs.map((d) => {
          const data = d.data();
          if (
            typeof data.image === "string" &&
            data.image.includes("google.com/imgres")
          ) {
            updateDoc(
              doc(db, "artifacts", appId, "public", "data", "events", d.id),
              { image: fixedRynearsonImg }
            ).catch(() => {});
            return { id: d.id, ...data, image: fixedRynearsonImg };
          }
          return { id: d.id, ...data };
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
      "event_requests"
    );
    const unsubRequests = onSnapshot(
      requestsColRef,
      (snapshot) => {
        const loadedReqs = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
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
      "campus_chats"
    );
    const unsubChats = onSnapshot(
      chatsColRef,
      (snapshot) => {
        const loadedChats = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
        loadedChats.sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0));
        setChatMessages(loadedChats);
      },
      (error) => console.error("Chats listener error:", error)
    );

    return () => {
      unsubProfile();
      unsubEvents();
      unsubRequests();
      unsubChats();
    };
  }, [user]);

  useEffect(() => {
    if (activeTab === "Chats" && chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [chatMessages, activeTab]);

  useEffect(() => {
    if (activeTab !== "Classes") return;
    let cancelled = false;

    const loadCatalog = async () => {
      try {
        setCatalogError("");
        let idx = catalogIndex;
        if (!idx) {
          setCatalogLoading(true);
          const res = await fetch("/data/catalog-index.json");
          if (!res.ok) throw new Error("Failed to load class catalog index");
          idx = await res.json();
          if (cancelled) return;
          setCatalogIndex(idx);
          const preferred =
            idx.terms?.find((t) => t.term === selectedCatalogTerm)?.term ||
            idx.terms?.[0]?.term;
          if (preferred && preferred !== selectedCatalogTerm) {
            setSelectedCatalogTerm(preferred);
            return;
          }
        }

        if (selectedCatalogTerm && !catalogByTerm[selectedCatalogTerm]) {
          setCatalogLoading(true);
          const termRes = await fetch(`/data/classes-${selectedCatalogTerm}.json`);
          if (!termRes.ok) {
            throw new Error(`Failed to load classes for term ${selectedCatalogTerm}`);
          }
          const termData = await termRes.json();
          if (cancelled) return;
          setCatalogByTerm((prev) => ({
            ...prev,
            [selectedCatalogTerm]: termData.sections || [],
          }));
        }
      } catch (err) {
        if (!cancelled) {
          console.error("Catalog load error:", err);
          setCatalogError("Unable to load EMU class catalog right now.");
        }
      } finally {
        if (!cancelled) setCatalogLoading(false);
      }
    };

    loadCatalog();
    return () => {
      cancelled = true;
    };
  }, [activeTab, selectedCatalogTerm, catalogIndex, catalogByTerm]);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3500);
  };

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

  const toggleVoice = () => {
    setVoiceEnabled((prev) => {
      const next = !prev;
      if (!next && typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
      return next;
    });
  };

  const handleBuddyClick = () => {
    const quotes = [
      "Swoop here! EMU Eagles fly high in Ypsilanti!",
      "Check out the Food tab for Dining Dollars & Student Center hours!",
      'Submit a campus event with "+ Create Event" to earn +30 XP when approved!',
      "Need to find Pray-Harrold or Sill Hall? Hit Locate on any building card!",
    ];
    buddySay(quotes[Math.floor(Math.random() * quotes.length)]);
  };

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

  const clearBlinkMarker = () => {
    if (blinkTimeoutRef.current) {
      clearTimeout(blinkTimeoutRef.current);
      blinkTimeoutRef.current = null;
    }
    blinkTargetRef.current = null;
    setBlinkMarkerPos(null);
  };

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

  const handleCampusChange = (campusName) => {
    setSelectedCampus(campusName);
    setSelectedAttractionId(null);
    clearBlinkMarker();
    const target = CAMPUS_VIEWS[campusName];
    if (target && mapViewRef.current) {
      mapViewRef.current.goTo({ center: target.center, zoom: target.zoom }, { duration: 900 });
      buddySay(`Zoomed map to ${campusName}!`);
    }
  };

  const handleAttractionRegionChange = (regionId) => {
    setAttractionRegion(regionId);
    setSelectedAttractionId(null);
    clearBlinkMarker();
    const regionCfg = ATTRACTION_REGIONS.find((r) => r.id === regionId);
    if (mapViewRef.current && regionCfg) {
      mapViewRef.current.popup?.close();
      mapViewRef.current.goTo(
        { center: regionCfg.mapCenter, zoom: regionCfg.mapZoom },
        { duration: 900 }
      );
      buddySay(`Switched to ${regionCfg.label} attractions & landmarks!`);
    }
  };

  const handleLocateAttraction = (attr) => {
    const regionCfg =
      ATTRACTION_REGIONS.find((r) => r.id === attr.region) || ATTRACTION_REGIONS[0];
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

  const handleLocateItem = async (lng, lat, label, buildingQuery, options = {}) => {
    if (!mapViewRef.current || !webMapRef.current) {
      showToast("Map is still initializing—try again in a moment!");
      return;
    }

    const rawTarget = (buildingQuery || label || "").split("(")[0].trim();
    const lowerRaw = rawTarget.toLowerCase();

    const extraAliases = [];
    if (lowerRaw.includes("halle") || lowerRaw.includes("library")) {
      extraAliases.push("Hall-E", "Halle Library", "Library");
    }
    if (lowerRaw.includes("eateries")) {
      extraAliases.push("Eastern Eateries", "Eateries");
    }
    if (lowerRaw.includes("commons")) {
      extraAliases.push("The Commons", "Commons");
    }
    if (lowerRaw.includes("crossroads")) {
      extraAliases.push("Crossroads Marketplace", "Crossroads");
    }
    if (lowerRaw.includes("student center")) {
      extraAliases.push("EMU Student Center", "Student Center");
    }
    if(lowerRaw.includes("rec/im") || lowerRaw.includes("rec im")) {
      extraAliases.push("Rec/IM", "Rec IM", "Recreation & Intramural Center");
    }

    const candidateTerms = Array.from(
      new Set(
        [
          rawTarget,
          rawTarget.replace(/^EMU\s+/i, "").trim(),
          rawTarget.replace(/^Bruce T\.\s+/i, "").trim(),
          rawTarget.replace(/\s+Science Complex$/i, "").trim(),
          rawTarget.replace(/\s+Building$/i, "").trim(),
          ...extraAliases,
        ].filter(Boolean)
      )
    );

    let matchedFeature = null;

    if (!options.skipCampusFeatureLookup) {
      try {
        await webMapRef.current.when();
        const featureLayers = webMapRef.current.allLayers
          .toArray()
          .filter((l) => l.type === "feature");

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
            .map((t) => VERIFIED_EMU_COORDS[t.toLowerCase()])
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
        : `Pinpointed ${label} on the EMU campus map!`
    );
  };

  const handleToggleAttending = async (ev) => {
    const isCurrentlyAttending = studentProfile.attendingEventIds.includes(ev.id);
    const hasAlreadyClaimedXP = studentProfile.claimedXpEventIds.includes(ev.id);
    const delta = isCurrentlyAttending ? -1 : 1;
    const nextCount = Math.max(0, (ev.attendingCount || 0) + delta);

    setStudentProfile((prev) => ({
      ...prev,
      attendingEventIds: isCurrentlyAttending
        ? prev.attendingEventIds.filter((id) => id !== ev.id)
        : [...prev.attendingEventIds, ev.id],
      claimedXpEventIds:
        !isCurrentlyAttending && !hasAlreadyClaimedXP
          ? [...prev.claimedXpEventIds, ev.id]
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
        const eventRef = doc(db, "artifacts", appId, "public", "data", "events", ev.id);

        if (isCurrentlyAttending) {
          await updateDoc(profileRef, { attendingEventIds: arrayRemove(ev.id) });
        } else {
          const profileUpdates = { attendingEventIds: arrayUnion(ev.id) };
          if (!hasAlreadyClaimedXP) {
            profileUpdates.claimedXpEventIds = arrayUnion(ev.id);
          }
          await updateDoc(profileRef, profileUpdates);
        }

        await updateDoc(eventRef, { attendingCount: nextCount });
      } catch (err) {
        console.error("Error syncing RSVP to Firestore:", err);
      }
    }
  };

  const addToGoogleCalendar = (ev) => {
    const startTime = new Date(ev.time).toISOString().replace(/-|:|\.\d\d\d/g, "");
    const url = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(
      ev.title
    )}&dates=${startTime}/${startTime}&details=${encodeURIComponent(
      ev.desc
    )}&location=${encodeURIComponent(ev.location)}`;
    window.open(url, "_blank", "noopener,noreferrer");
  };

  const handleCreateEventSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      title: newEventForm.title.trim(),
      time: newEventForm.time,
      badge: newEventForm.badge,
      location: newEventForm.location.trim(),
      lng: parseFloat(newEventForm.lng) || -83.6273,
      lat: parseFloat(newEventForm.lat) || 42.2507,
      image:
        newEventForm.image.trim() ||
        "https://images.unsplash.com/photo-1523580494863-6f3031224c94?auto=format&fit=crop&w=600&q=80",
      desc: newEventForm.desc.trim(),
      submittedBy: `${studentProfile.displayName} (${studentProfile.major})`,
      createdAt: Date.now(),
    };

    try {
      await addDoc(
        collection(db, "artifacts", appId, "public", "data", "event_requests"),
        payload
      );
      setShowCreateModal(false);
      setNewEventForm({
        title: "",
        time: "2026-11-25T17:00",
        badge: "Social",
        location: "EMU Student Center",
        lng: -83.6273,
        lat: 42.2507,
        image:
          "https://images.unsplash.com/photo-1523580494863-6f3031224c94?auto=format&fit=crop&w=600&q=80",
        desc: "",
      });
      setActiveTab("REQUESTS");
      showToast("Event submitted to REQUESTS queue!");
      buddySay("Event submitted! Approve it in the REQUESTS tab to publish it live.");
    } catch (err) {
      console.error("Failed to create event request:", err);
      showToast("Error submitting event request.");
    }
  };

  const handleApproveRequest = async (req) => {
    try {
      const approvedEvent = {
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
        collection(db, "artifacts", appId, "public", "data", "events"),
        approvedEvent
      );
      await deleteDoc(
        doc(db, "artifacts", appId, "public", "data", "event_requests", req.id)
      );

      await awardXP(30, `Approved "${req.title}"! It is now live on the EMU map. +30 XP!`);
      showToast(`Approved "${req.title}" (+30 XP)`);
    } catch (err) {
      console.error("Error approving request:", err);
    }
  };

  const handleDeclineRequest = async (req) => {
    try {
      await deleteDoc(
        doc(db, "artifacts", appId, "public", "data", "event_requests", req.id)
      );
      showToast(`Declined request "${req.title}"`);
      buddySay(`Removed "${req.title}" from the pending queue.`);
    } catch (err) {
      console.error("Error declining request:", err);
    }
  };

  const persistTermSchedules = async (updatedSchedulesByTerm) => {
    const flattened = flattenSchedulesByTerm(updatedSchedulesByTerm);
    setStudentProfile((prev) => ({
      ...prev,
      savedSchedulesByTerm: updatedSchedulesByTerm,
      savedClasses: flattened,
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
            savedSchedulesByTerm: updatedSchedulesByTerm,
            savedClasses: flattened,
          },
          { merge: true }
        );
      } catch (err) {
        console.error("Error saving class schedule:", err);
      }
    }
  };

  const handleAddClass = async (e) => {
    e.preventDefault();
    if (!newClassForm.course.trim()) return;

    const isSpecialOnline = newClassForm.building === "Online";
    const isSpecialTba = newClassForm.building === "TBA";
    const buildingObj =
      isSpecialOnline || isSpecialTba
        ? null
        : EMU_ACADEMIC_BUILDINGS.find((b) => b.name === newClassForm.building) ||
          EMU_ACADEMIC_BUILDINGS[0];
    const trimmedRoom =
      isSpecialOnline || isSpecialTba ? "" : (newClassForm.room || "").trim();
    const normalizedRoom = trimmedRoom ? trimmedRoom.toUpperCase() : null;

    classSeqRef.current += 1;
    const newEntry = {
      id: `cls-${classSeqRef.current}`,
      term: selectedCatalogTerm,
      course: newClassForm.course.trim().toUpperCase(),
      building: isSpecialOnline ? "Online" : isSpecialTba ? "TBA" : buildingObj.name,
      room: normalizedRoom,
      time:
        newClassForm.time.trim() ||
        (isSpecialOnline ? "Online (Asynchronous)" : isSpecialTba ? "TBA" : "TBD"),
      locationType: isSpecialOnline ? "online" : isSpecialTba ? "tba" : "campus",
      isOnline: isSpecialOnline,
      isTba: isSpecialTba,
      lng: buildingObj ? buildingObj.lng : null,
      lat: buildingObj ? buildingObj.lat : null,
    };

    const currentTermClasses =
      studentProfile.savedSchedulesByTerm?.[selectedCatalogTerm] || [];
    const updatedSchedulesByTerm = {
      ...studentProfile.savedSchedulesByTerm,
      [selectedCatalogTerm]: [...currentTermClasses, newEntry],
    };

    setNewClassForm({
      course: "",
      building: "Pray-Harrold",
      room: "",
      time: "TR 11:00 AM",
    });
    await persistTermSchedules(updatedSchedulesByTerm);
    await awardXP(
      15,
      `Added ${newEntry.course}${newEntry.room ? ` (${newEntry.building} ${newEntry.room})` : ` (${newEntry.building})`}! +15 XP!`
    );
  };

  const handleAddCatalogSection = async (sec) => {
    const currentTermClasses =
      studentProfile.savedSchedulesByTerm?.[selectedCatalogTerm] || [];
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
      ...studentProfile.savedSchedulesByTerm,
      [selectedCatalogTerm]: [...currentTermClasses, newEntry],
    };

    setClassSearchQuery("");
    await persistTermSchedules(updatedSchedulesByTerm);
    await awardXP(
      15,
      `Added ${newEntry.course}${newEntry.room ? ` (${newEntry.building} ${newEntry.room})` : ` (${newEntry.building})`}! +15 XP!`
    );
  };

  const handleRemoveClass = async (classId) => {
    const currentTermClasses =
      studentProfile.savedSchedulesByTerm?.[selectedCatalogTerm] || [];
    const updatedSchedulesByTerm = {
      ...studentProfile.savedSchedulesByTerm,
      [selectedCatalogTerm]: currentTermClasses.filter((c) => c.id !== classId),
    };
    await persistTermSchedules(updatedSchedulesByTerm);
  };

  const handleSendChat = async (e) => {
    e.preventDefault();
    if (!chatInput.trim()) return;

    const msgPayload = {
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
        collection(db, "artifacts", appId, "public", "data", "campus_chats"),
        msgPayload
      );
      await awardXP(5);
    } catch (err) {
      console.error("Error sending chat message:", err);
    }
  };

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
            savedSchedulesByTerm: studentProfile.savedSchedulesByTerm,
            savedClasses: flattenSchedulesByTerm(studentProfile.savedSchedulesByTerm),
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

      <header className="bg-emu-green text-white shadow-lg z-20">
        <div className="max-w-full mx-auto px-4 lg:px-6 py-3 flex flex-wrap justify-between items-center gap-3">
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <GraduationCap className="w-7 h-7 text-yellow-400" />
              <span className="font-bold text-xl tracking-wide">EMU Info Map</span>
            </div>
            <select
              value={selectedCampus}
              onChange={(e) => handleCampusChange(e.target.value)}
              className="bg-emu-dark text-white text-xs sm:text-sm py-1.5 px-3 rounded border border-green-600 focus:outline-none"
            >
              <option value="Eastern Michigan University">
                Eastern Michigan University
              </option>
              <option value="Main Campus">Main Campus</option>
              <option value="West Campus">West Campus</option>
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

      <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
        <div className="w-full md:w-1/2 p-5 overflow-y-auto emu-scrollbar border-r border-gray-200 bg-gray-50 flex flex-col">
          {activeTab === "Events" && (
            <>
              <div className="flex justify-between items-center mb-5">
                <div className="flex items-center space-x-3">
                  <h2 className="text-2xl font-extrabold text-emu-dark tracking-tight">
                    EVENTS
                  </h2>
                  <span className="text-xs bg-emu-light text-emu-green font-bold px-2.5 py-1 rounded-full">
                    EMU Campus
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
                {events.map((ev) => {
                  const isAttending = studentProfile.attendingEventIds.includes(ev.id);
                  const isXpClaimed = studentProfile.claimedXpEventIds.includes(ev.id);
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
                })}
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
                  {EMU_FOOD_LOCATIONS.length} Locations
                </span>
              </div>

              {EMU_FOOD_LOCATIONS.map((spot) => (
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
            const availableTerms = catalogIndex?.terms?.length
              ? catalogIndex.terms
              : DEFAULT_CATALOG_TERMS;
            const activeTermMeta =
              availableTerms.find((t) => t.term === selectedCatalogTerm) ||
              availableTerms[0];
            const activeTermClasses =
              studentProfile.savedSchedulesByTerm?.[selectedCatalogTerm] || [];

            return (
            <div className="space-y-5 pb-20">
              <div className="flex items-center space-x-2">
                <BookOpen className="w-6 h-6 text-emu-green" />
                <h2 className="text-2xl font-extrabold text-emu-dark">
                  CLASSES & ACADEMIC BUILDINGS
                </h2>
              </div>

              <div className="bg-white rounded-xl p-4 shadow-sm border border-green-200">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <div className="flex w-full items-center justify-between gap-2 flex-wrap">
                    <h3 className="text-sm font-extrabold text-emu-dark">My EMU Class Schedule (+15 XP per class)</h3>
                    <button type="button" aria-pressed={showClassRoutes} onClick={() => setShowClassRoutes(v => !v)} className="ml-auto px-3 py-2 bg-emu-green hover:bg-emu-dark text-white text-xs font-bold rounded-lg flex items-center gap-1">
                      <Navigation className="w-4 h-4" /> {showClassRoutes ? "Class Schedule" : "Class Routes"}
                    </button>
                  </div>
                  <div className="flex items-center gap-3">
                    <div
                      className="inline-flex bg-gray-100 p-0.5 rounded-lg border border-gray-200"
                      role="tablist"
                      aria-label="Semester Switcher"
                    >
                      {availableTerms.map((t) => {
                        const isActive = t.term === selectedCatalogTerm;
                        const count = (
                          studentProfile.savedSchedulesByTerm?.[t.term] || []
                        ).length;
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
                    <button
                      type="button"
                      onClick={() => setShowManualClassForm((prev) => !prev)}
                      className="text-xs font-bold text-emu-green hover:underline"
                    >
                      {showManualClassForm ? "Hide manual entry" : "Or add manually"}
                    </button>
                  </div>
                </div>

                {showClassRoutes ? <ClassRoutes key={selectedCatalogTerm} savedClasses={activeTermClasses} termLabel={activeTermMeta.termDesc} onBack={() => setShowClassRoutes(false)} /> : <>
                <div className="mb-3">
                  <input
                    type="text"
                    placeholder={`Search ${activeTermMeta.termDesc} classes (e.g. COSC 411, CRN, title)...`}
                    value={classSearchQuery}
                    onChange={(e) => setClassSearchQuery(e.target.value)}
                    className="w-full px-2.5 py-1.5 border rounded-lg text-xs focus:ring-2 focus:ring-emu-green outline-none"
                  />
                </div>

                {catalogLoading && (
                  <p className="text-xs text-gray-500 mb-2">Loading EMU class catalog...</p>
                )}
                {catalogError && (
                  <p className="text-xs text-red-600 mb-2">{catalogError}</p>
                )}

                {classSearchQuery.trim().length >= 2 && !catalogLoading && (
                  <div className="max-h-60 overflow-y-auto emu-scrollbar border border-gray-200 rounded-lg divide-y divide-gray-100 mb-3">
                    {(() => {
                      const rawQ = classSearchQuery.trim().toLowerCase();
                      const compactQ = rawQ.replace(/\s+/g, "");
                      const sections = catalogByTerm[selectedCatalogTerm] || [];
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

                {showManualClassForm && (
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
                      {EMU_ACADEMIC_BUILDINGS.map((b) => (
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
                </>}
              </div>

              <div className="space-y-3">
                {EMU_ACADEMIC_BUILDINGS.map((b) => (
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
            </div>
            );
          })()}

          {activeTab === "Attractions" && (() => {
            const activeRegionMeta =
              ATTRACTION_REGIONS.find((r) => r.id === attractionRegion) ||
              ATTRACTION_REGIONS[0];
            const activeAttractions = ATTRACTIONS_BY_REGION[attractionRegion] || [];

            return (
              <div className="space-y-4 pb-20">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-2">
                  <div className="flex items-center space-x-2">
                    <Landmark className="w-6 h-6 text-emu-green shrink-0" />
                    <h2 className="text-xl sm:text-2xl font-extrabold text-emu-dark">
                      {activeRegionMeta.heading}
                    </h2>
                  </div>

                  <div
                    className="inline-flex bg-gray-200/80 p-1 rounded-xl self-start sm:self-auto"
                    role="tablist"
                    aria-label="Attraction Region Switcher"
                  >
                    {ATTRACTION_REGIONS.map((region) => {
                      const isActive = attractionRegion === region.id;
                      const count = (ATTRACTIONS_BY_REGION[region.id] || []).length;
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

              {EMU_POIS.map((poi) => (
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
                  <h2 className="text-2xl font-extrabold text-emu-dark">CAMPUS CHATS</h2>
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
                    No messages in {chatChannel} yet. Start the conversation (+5 XP)!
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
                    EVENT APPROVAL QUEUE
                  </h2>
                </div>
                <span className="text-xs bg-yellow-100 text-yellow-900 font-bold px-2.5 py-1 rounded-full">
                  {requests.length} Pending
                </span>
              </div>

              {requests.length === 0 ? (
                <div className="bg-white rounded-xl p-8 text-center border border-gray-200">
                  <p className="text-sm font-bold text-gray-700">
                    All student event requests have been reviewed!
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
                          Submitted by: {req.submittedBy || "EMU Student"}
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
                : selectedCampus}
            </span>
          </div>
        </div>
      </div>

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
                Eagles attending
              </p>
              {studentProfile.claimedXpEventIds.includes(selectedEventModal.id) && (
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
                  {studentProfile.attendingEventIds.includes(selectedEventModal.id)
                    ? "You're attending!"
                    : "Attend?"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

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
                  placeholder="e.g., EMU Student Center"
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