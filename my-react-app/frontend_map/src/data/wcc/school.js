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
