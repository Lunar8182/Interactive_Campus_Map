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
