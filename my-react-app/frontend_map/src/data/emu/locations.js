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
