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
