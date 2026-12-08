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
